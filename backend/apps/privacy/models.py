import uuid

from django.conf import settings
from django.db import models

TERMS_VERSION = "terms-draft-0.1"


class ConsentRecord(models.Model):
    """Append-only proof of a consent choice: purpose, choice, version, timestamp.

    No IP address or user agent is stored. `user` is null for anonymous cookie choices.
    """

    PURPOSES = [("terms", "Terms & Privacy Policy"), ("marketing", "Marketing emails"),
                ("cookies_functional", "Functional cookies"), ("cookies_analytics", "Analytics cookies")]
    user = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="consents")
    purpose = models.CharField(max_length=24, choices=PURPOSES)
    granted = models.BooleanField()
    version = models.CharField(max_length=40)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["user", "purpose", "created_at"])]

    def save(self, *args, **kwargs):
        if not self._state.adding:
            raise PermissionError("Consent records are immutable.")
        super().save(*args, **kwargs)


class RequestType(models.TextChoices):
    ACCESS = "access", "Access (copy of data)"
    CORRECTION = "correction", "Correction"
    DELETION = "deletion", "Deletion"


class RequestStatus(models.TextChoices):
    OPEN = "open", "Open"
    IN_PROGRESS = "in_progress", "In progress"
    COMPLETED = "completed", "Completed"
    REJECTED = "rejected", "Rejected"


class PrivacyRequest(models.Model):
    public_id = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="privacy_requests")
    type = models.CharField(max_length=12, choices=RequestType.choices)
    details = models.TextField(blank=True, max_length=2000)
    status = models.CharField(max_length=12, choices=RequestStatus.choices, default=RequestStatus.OPEN, db_index=True)
    staff_note = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    resolved_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
