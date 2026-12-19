import uuid

from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class Category(models.Model):
    slug = models.SlugField(unique=True)
    name_ar = models.CharField(max_length=100)
    name_fr = models.CharField(max_length=100)
    name_en = models.CharField(max_length=100)
    requires_no_equity_notice = models.BooleanField(default=False)

    class Meta:
        verbose_name_plural = "categories"
        ordering = ["slug"]

    def __str__(self):
        return self.slug


class Status(models.TextChoices):
    DRAFT = "draft", "Draft"
    PENDING_REVIEW = "pending_review", "Pending review"
    NEEDS_CHANGES = "needs_changes", "Needs changes"
    APPROVED = "approved", "Approved"
    REJECTED = "rejected", "Rejected"
    ACTIVE = "active", "Active"
    COMPLETED = "completed", "Completed"
    SUSPENDED = "suspended", "Suspended"
    CANCELLED = "cancelled", "Cancelled"


PUBLIC_STATUSES = (Status.APPROVED, Status.ACTIVE, Status.COMPLETED)


class CampaignQuerySet(models.QuerySet):
    def public(self):
        return self.filter(status__in=PUBLIC_STATUSES)


class Campaign(models.Model):
    """Money is stored as integer DZD (whole dinars) with an explicit currency field."""

    public_id = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="campaigns")
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="campaigns")
    title = models.CharField(max_length=160)
    summary = models.CharField(max_length=300)
    description = models.TextField()
    wilaya_code = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(69)])
    goal_amount = models.PositiveBigIntegerField(validators=[MinValueValidator(1000), MaxValueValidator(100_000_000)])
    currency = models.CharField(max_length=3, default="DZD", editable=False)
    no_equity_acknowledged = models.BooleanField(default=False)
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.DRAFT, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    submitted_at = models.DateTimeField(null=True, blank=True)

    objects = CampaignQuerySet.as_manager()

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["status", "category", "wilaya_code"])]
        constraints = [
            models.CheckConstraint(condition=models.Q(goal_amount__gte=1000), name="campaign_goal_min"),
            models.CheckConstraint(condition=models.Q(wilaya_code__gte=1, wilaya_code__lte=69), name="campaign_wilaya_range"),
        ]

    def __str__(self):
        return self.title


class Decision(models.TextChoices):
    APPROVE = "approve", "Approve"
    REJECT = "reject", "Reject"
    REQUEST_CHANGES = "request_changes", "Request changes"
    SUSPEND = "suspend", "Suspend"


class CampaignReview(models.Model):
    """Review history. `checks_performed` feeds the Verified badge explanation."""

    campaign = models.ForeignKey(Campaign, on_delete=models.CASCADE, related_name="reviews")
    reviewer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="+")
    decision = models.CharField(max_length=20, choices=Decision.choices)
    notes = models.TextField()
    checks_performed = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
