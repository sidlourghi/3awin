from django.core.exceptions import ValidationError as DjangoValidationError
from django.http import FileResponse
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.exceptions import NotFound, ValidationError
from rest_framework.parsers import MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.audit.models import record
from apps.campaigns import services
from apps.campaigns.models import Campaign

from .models import CampaignDocument
from .serializers import DocumentSerializer, UploadSerializer
from .validators import inspect_upload


class CampaignDocuments(APIView):
    parser_classes = [MultiPartParser]
    throttle_scope = "upload"

    def _campaign(self, request, public_id):
        return get_object_or_404(Campaign, public_id=public_id, owner=request.user)

    def get(self, request, public_id):
        c = self._campaign(request, public_id)
        return Response(DocumentSerializer(c.documents.all(), many=True).data)

    def post(self, request, public_id):
        c = self._campaign(request, public_id)
        if c.status not in services.OWNER_EDITABLE:
            raise ValidationError("Documents can only be added while the campaign is a draft or needs changes.")
        s = UploadSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        f = s.validated_data["file"]
        try:
            ext, ctype, size, digest = inspect_upload(f)
        except DjangoValidationError as e:
            raise ValidationError({"file": e.messages})
        doc = CampaignDocument(campaign=c, doc_type=s.validated_data["doc_type"], extension=ext,
                               content_type=ctype, size=size, sha256=digest)
        doc.file.save("upload", f, save=False)
        doc.save()
        record(request.user, "document.uploaded", c, document=str(doc.public_id), doc_type=doc.doc_type)
        return Response(DocumentSerializer(doc).data, status=status.HTTP_201_CREATED)


class DocumentDownload(APIView):
    """Only the campaign owner or a moderator (never the owner of another campaign). Every read is audited."""

    def get(self, request, public_id):
        doc = get_object_or_404(CampaignDocument.objects.select_related("campaign"), public_id=public_id)
        u = request.user
        if not (doc.campaign.owner_id == u.id or u.is_moderator):
            raise NotFound()  # do not reveal existence
        record(u, "document.accessed", doc.campaign, document=str(doc.public_id),
               by="owner" if doc.campaign.owner_id == u.id else "staff")
        resp = FileResponse(doc.file.open("rb"), content_type=doc.content_type, as_attachment=True,
                            filename=f"evidence-{doc.public_id}{doc.extension}")
        resp["X-Content-Type-Options"] = "nosniff"
        resp["Cache-Control"] = "private, no-store"
        return resp
