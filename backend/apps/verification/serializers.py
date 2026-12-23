from rest_framework import serializers

from .models import CampaignDocument, DocType


class DocumentSerializer(serializers.ModelSerializer):
    """Metadata only: never exposes a file path or URL."""

    class Meta:
        model = CampaignDocument
        fields = ["public_id", "doc_type", "content_type", "size", "uploaded_at"]


class UploadSerializer(serializers.Serializer):
    doc_type = serializers.ChoiceField(choices=DocType.choices)
    file = serializers.FileField()
