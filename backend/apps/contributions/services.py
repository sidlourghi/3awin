import re
from decimal import Decimal

from django.core.exceptions import PermissionDenied, ValidationError
from django.db import IntegrityError, transaction
from django.db.models import Count, Sum
from django.utils import timezone

from apps.audit.models import record
from apps.campaigns.models import Campaign, Status

from .models import MAX_AMOUNT, MIN_AMOUNT, Contribution, ContributionStatus
from .providers import get_provider


class Conflict(Exception):
    """Same idempotency key reused with different parameters, or an incompatible transition."""


def parse_amount(raw) -> Decimal:
    if isinstance(raw, float) or isinstance(raw, bool):
        raise ValidationError("Amount must be a string or integer, not a float.")
    text = str(raw).strip() if raw is not None else ""
    if not re.fullmatch(r"\d{1,9}(\.\d{1,2})?", text):  # plain decimal only: no exponent, sign, NaN, Infinity
        raise ValidationError("Amount must be a positive number with at most 2 decimal places.")
    amount = Decimal(text)
    if not (MIN_AMOUNT <= amount <= MAX_AMOUNT):
        raise ValidationError(f"Amount must be between {MIN_AMOUNT} and {MAX_AMOUNT} DZD.")
    return amount.quantize(Decimal("0.01"))


def campaign_totals(campaign: Campaign) -> dict:
    """Totals computed only from succeeded simulated contributions."""
    agg = campaign.contributions.filter(status=ContributionStatus.SUCCEEDED).aggregate(
        total=Sum("amount"), n=Count("id"))
    total = Decimal(agg["total"] or 0).quantize(Decimal("0.01"))
    return {"amount": total, "count": agg["n"] or 0}


def initiate(campaign: Campaign, user, raw_amount, idempotency_key: str):
    """Returns (contribution, created). Same key + same amount returns the existing row."""
    if not idempotency_key or not (8 <= len(idempotency_key) <= 64) or not idempotency_key.isascii():
        raise ValidationError("Idempotency-Key header (8-64 ASCII characters) is required.")
    amount = parse_amount(raw_amount)

    def existing():
        c = Contribution.objects.filter(contributor=user, idempotency_key=idempotency_key).first()
        if c is None:
            return None
        if c.amount != amount or c.campaign_id != campaign.pk:
            raise Conflict("Idempotency-Key was already used with different parameters.")
        return c

    found = existing()
    if found:
        return found, False
    if campaign.status != Status.ACTIVE:
        raise ValidationError("This campaign is not accepting contributions.")
    if campaign.owner_id == user.id:
        raise PermissionDenied("Campaign owners cannot contribute to their own campaign.")
    intent = get_provider().create_intent(amount=amount, currency="DZD")
    try:
        with transaction.atomic():
            c = Contribution.objects.create(
                campaign=campaign, contributor=user, amount=amount,
                provider_reference=intent.reference, idempotency_key=idempotency_key)
            record(user, "contribution.created", c, amount=str(amount), simulation=True)
        return c, True
    except IntegrityError:  # lost a race on the unique (contributor, key) constraint
        found = existing()
        if found:
            return found, False
        raise


@transaction.atomic
def confirm(contribution: Contribution, user, outcome: str) -> Contribution:
    c = Contribution.objects.select_for_update().get(pk=contribution.pk)
    if c.contributor_id != user.id:
        raise PermissionDenied("Not your contribution.")
    provider = get_provider(c.provider)
    target = provider.resolve(reference=c.provider_reference, outcome=outcome)
    if c.status == target:
        return c  # duplicate confirmation: return the existing result, change nothing
    if c.status != ContributionStatus.PENDING:
        raise Conflict(f"Contribution is already {c.status}.")
    c.status = target
    c.settled_at = timezone.now()
    c.save(update_fields=["status", "settled_at"])
    record(user, f"contribution.{target}", c, amount=str(c.amount), simulation=True)
    return c


@transaction.atomic
def cancel(contribution: Contribution, user) -> Contribution:
    c = Contribution.objects.select_for_update().get(pk=contribution.pk)
    if c.contributor_id != user.id:
        raise PermissionDenied("Not your contribution.")
    if c.status == ContributionStatus.CANCELLED:
        return c
    if c.status != ContributionStatus.PENDING:
        raise Conflict(f"Contribution is already {c.status}.")
    c.status = ContributionStatus.CANCELLED
    c.settled_at = timezone.now()
    c.save(update_fields=["status", "settled_at"])
    record(user, "contribution.cancelled", c, simulation=True)
    return c
