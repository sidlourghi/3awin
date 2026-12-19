"""Single place where campaign status transitions are decided. API input never writes `status` directly."""
from django.core.exceptions import PermissionDenied, ValidationError
from django.db import transaction
from django.utils import timezone

from apps.audit.models import record

from .models import Campaign, CampaignReview, Decision, Status

OWNER_EDITABLE = (Status.DRAFT, Status.NEEDS_CHANGES)
OWNER_CANCELLABLE = (Status.DRAFT, Status.NEEDS_CHANGES, Status.PENDING_REVIEW, Status.APPROVED, Status.ACTIVE)


def _require_moderator(actor):
    if not getattr(actor, "is_authenticated", False) or not actor.is_moderator:
        raise PermissionDenied("Moderator role required.")


def _require_owner(actor, campaign):
    if campaign.owner_id != actor.id:
        raise PermissionDenied("Only the campaign owner can do this.")


def _check_complete(campaign, owner):
    if not owner.email_verified:
        raise ValidationError("Verify your email before submitting a campaign.")
    if not campaign.documents.exists():
        raise ValidationError("Upload at least one evidence document before submitting.")
    category = campaign.category
    if category.requires_no_equity_notice and not campaign.no_equity_acknowledged:
        raise ValidationError("Business campaigns must acknowledge that contributions grant no ownership or return.")


@transaction.atomic
def submit(campaign: Campaign, actor) -> Campaign:
    campaign = Campaign.objects.select_for_update().get(pk=campaign.pk)
    _require_owner(actor, campaign)
    if campaign.status not in OWNER_EDITABLE:
        raise ValidationError(f"Cannot submit a campaign in status '{campaign.status}'.")
    _check_complete(campaign, actor)
    campaign.status = Status.PENDING_REVIEW
    campaign.submitted_at = timezone.now()
    campaign.save(update_fields=["status", "submitted_at", "updated_at"])
    record(actor, "campaign.submitted", campaign)
    return campaign


@transaction.atomic
def cancel(campaign: Campaign, actor) -> Campaign:
    campaign = Campaign.objects.select_for_update().get(pk=campaign.pk)
    _require_owner(actor, campaign)
    if campaign.status not in OWNER_CANCELLABLE:
        raise ValidationError(f"Cannot cancel a campaign in status '{campaign.status}'.")
    campaign.status = Status.CANCELLED
    campaign.save(update_fields=["status", "updated_at"])
    record(actor, "campaign.cancelled", campaign)
    return campaign


@transaction.atomic
def launch(campaign: Campaign, actor) -> Campaign:
    """Owner moves an Approved campaign to Active."""
    campaign = Campaign.objects.select_for_update().get(pk=campaign.pk)
    _require_owner(actor, campaign)
    if campaign.status != Status.APPROVED:
        raise ValidationError("Only an approved campaign can be launched.")
    campaign.status = Status.ACTIVE
    campaign.save(update_fields=["status", "updated_at"])
    record(actor, "campaign.launched", campaign)
    return campaign


_REVIEW_RULES = {
    Decision.APPROVE: ({Status.PENDING_REVIEW}, Status.APPROVED),
    Decision.REJECT: ({Status.PENDING_REVIEW}, Status.REJECTED),
    Decision.REQUEST_CHANGES: ({Status.PENDING_REVIEW}, Status.NEEDS_CHANGES),
    Decision.SUSPEND: ({Status.APPROVED, Status.ACTIVE}, Status.SUSPENDED),
}


@transaction.atomic
def review(campaign: Campaign, actor, decision: str, notes: str, checks_performed=None) -> Campaign:
    _require_moderator(actor)
    campaign = Campaign.objects.select_for_update().get(pk=campaign.pk)
    if campaign.owner_id == actor.id:
        raise PermissionDenied("Owners cannot review their own campaigns.")
    if decision not in _REVIEW_RULES:
        raise ValidationError("Unknown decision.")
    allowed_from, target = _REVIEW_RULES[decision]
    if campaign.status not in allowed_from:
        raise ValidationError(f"Cannot '{decision}' a campaign in status '{campaign.status}'.")
    if not notes or not notes.strip():
        raise ValidationError("A reason/notes text is required.")
    checks = list(checks_performed or [])
    if decision == Decision.APPROVE and not checks:
        raise ValidationError("Approval requires the list of verification checks performed.")
    CampaignReview.objects.create(
        campaign=campaign, reviewer=actor, decision=decision, notes=notes.strip(), checks_performed=checks
    )
    campaign.status = target
    campaign.save(update_fields=["status", "updated_at"])
    record(actor, f"campaign.{decision}", campaign, checks=checks)
    from apps.engagement.notify import notify
    notify(campaign.owner, f"campaign_{decision}", campaign, notes.strip()[:300])
    return campaign
