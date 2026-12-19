import uuid

from django.conf import settings
from django.core.files.storage import FileSystemStorage
from django.db import models

from apps.campaigns.models import Campaign

def private_storage():
    return FileSystemStorage(location=settings.PRIVATE_MEDIA_ROOT, base_url=None)


def evidence_path(instance, filename):
    # Server-generated name: user-supplied filenames never reach the filesystem.
    return f"evidence/{instance.campaign.public_id}/{uuid.uuid4().hex}{instance.extension}"


class DocType(models.TextChoices):
    IDENTITY = "identity", "Identity document"
    MEDICAL = "medical", "Medical evidence"
    COST_ESTIMATE = "cost_estimate", "Cost estimate"
    ENROLMENT = "enrolment", "Enrolment / admission evidence"
    SITUATION = "situation", "Evidence of the situation"
    BUSINESS_PLAN = "business_plan", "Project description / budget"
    ORGANISATION = "organisation", "Organisation registration / authority"
    OTHER = "other", "Other"


class CampaignDocument(models.Model):
    """Private evidence. Never served from a public path; see views.DocumentDownload."""

    public_id = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    campaign = models.ForeignKey(Campaign, on_delete=models.CASCADE, related_name="documents")
    doc_type = models.CharField(max_length=20, choices=DocType.choices)
    file = models.FileField(upload_to=evidence_path, storage=private_storage)
    extension = models.CharField(max_length=5)
    content_type = models.CharField(max_length=40)
    size = models.PositiveIntegerField()
    sha256 = models.CharField(max_length=64)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-uploaded_at"]
