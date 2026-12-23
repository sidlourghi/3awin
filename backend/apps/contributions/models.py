import uuid
from decimal import Decimal

from django.conf import settings
from django.db import models

from apps.campaigns.models import Campaign

MIN_AMOUNT = Decimal("100.00")
MAX_AMOUNT = Decimal("1000000.00")


class ContributionStatus(models.TextChoices):
    PENDING = "pending", "Pending"
    SUCCEEDED = "succeeded", "Succeeded (simulated)"
    FAILED = "failed", "Failed"
    CANCELLED = "cancelled", "Cancelled"


class Contribution(models.Model):
    """A SIMULATED contribution. `is_simulation` is always True in this codebase.

    Money rule: DecimalField(12, 2) in `currency` (DZD); all arithmetic uses Decimal, never float.
    Rows are never edited through the API except via services.py transitions.
    """

    public_id = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    campaign = models.ForeignKey(Campaign, on_delete=models.PROTECT, related_name="contributions")
    contributor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="contributions")
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    currency = models.CharField(max_length=3, default="DZD", editable=False)
    status = models.CharField(max_length=10, choices=ContributionStatus.choices, default=ContributionStatus.PENDING, db_index=True)
    provider = models.CharField(max_length=20, default="sandbox", editable=False)
    provider_reference = models.CharField(max_length=64, unique=True)
    is_simulation = models.BooleanField(default=True, editable=False)
    idempotency_key = models.CharField(max_length=64)
    created_at = models.DateTimeField(auto_now_add=True)
    settled_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
        constraints = [
            models.UniqueConstraint(fields=["contributor", "idempotency_key"], name="contribution_idem_unique"),
            models.CheckConstraint(condition=models.Q(amount__gt=0), name="contribution_amount_positive"),
            models.CheckConstraint(condition=models.Q(is_simulation=True), name="contribution_simulation_only"),
        ]
        indexes = [models.Index(fields=["campaign", "status"])]
