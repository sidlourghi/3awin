from django.core.exceptions import PermissionDenied as DjangoPermissionDenied
from django.core.exceptions import ValidationError as DjangoValidationError
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.generics import ListAPIView, ListCreateAPIView, RetrieveAPIView, RetrieveUpdateAPIView
from rest_framework.response import Response
from rest_framework.views import APIView

from . import services
from .models import Campaign, Category, Status
from .permissions import IsModerator
from .serializers import (CampaignOwnerSerializer, ModerationCampaignSerializer, CampaignPublicSerializer, CategorySerializer,
                          ReviewInputSerializer)


def _run(fn, *args, **kwargs):
    try:
        return fn(*args, **kwargs)
    except DjangoPermissionDenied as e:
        raise PermissionDenied(str(e))
    except DjangoValidationError as e:
        raise ValidationError(e.messages)


class CategoryList(ListAPIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes: list = []
    serializer_class = CategorySerializer
    queryset = Category.objects.all()
    pagination_class = None


class PublicCampaignList(ListAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = CampaignPublicSerializer

    def get_queryset(self):
        qs = Campaign.objects.public().select_related("category")
        p = self.request.query_params
        if p.get("category"):
            qs = qs.filter(category__slug=p["category"])
        if p.get("wilaya") and p["wilaya"].isdigit():
            qs = qs.filter(wilaya_code=int(p["wilaya"]))
        if p.get("q"):
            qs = qs.filter(title__icontains=p["q"][:100])
        return qs


class PublicCampaignDetail(RetrieveAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = CampaignPublicSerializer
    lookup_field = "public_id"

    def get_queryset(self):
        return Campaign.objects.public().select_related("category")


class MyCampaigns(ListCreateAPIView):
    serializer_class = CampaignOwnerSerializer
    throttle_scope = "campaign_write"

    def get_queryset(self):
        return Campaign.objects.filter(owner=self.request.user).select_related("category")

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user, status=Status.DRAFT)


class MyCampaignDetail(RetrieveUpdateAPIView):
    serializer_class = CampaignOwnerSerializer
    lookup_field = "public_id"
    http_method_names = ["get", "patch", "head", "options"]

    def get_queryset(self):  # object-level scoping: owners only see their own
        return Campaign.objects.filter(owner=self.request.user)

    def perform_update(self, serializer):
        if serializer.instance.status not in services.OWNER_EDITABLE:
            raise ValidationError("This campaign can no longer be edited.")
        serializer.save()


class _OwnerAction(APIView):
    action = None

    def post(self, request, public_id):
        campaign = get_object_or_404(Campaign, public_id=public_id, owner=request.user)
        campaign = _run(self.action, campaign, request.user)
        return Response(CampaignOwnerSerializer(campaign).data)


class SubmitView(_OwnerAction):
    action = staticmethod(services.submit)


class CancelView(_OwnerAction):
    action = staticmethod(services.cancel)


class LaunchView(_OwnerAction):
    action = staticmethod(services.launch)


class ReviewQueue(ListAPIView):
    """Pending review by default; `?status=` lists any status (campaign status management view)."""

    permission_classes = [IsModerator]
    serializer_class = ModerationCampaignSerializer

    def get_queryset(self):
        st = self.request.query_params.get("status", Status.PENDING_REVIEW)
        qs = Campaign.objects.select_related("owner", "category")
        if st != "all":
            if st not in Status.values:
                raise ValidationError({"status": "Unknown status."})
            qs = qs.filter(status=st)
        return qs.order_by("submitted_at", "created_at")


class ModerationDetail(RetrieveAPIView):
    permission_classes = [IsModerator]
    serializer_class = ModerationCampaignSerializer
    lookup_field = "public_id"
    queryset = Campaign.objects.select_related("owner", "category")

    def retrieve(self, request, *args, **kwargs):
        from apps.audit.models import record
        resp = super().retrieve(request, *args, **kwargs)
        record(request.user, "campaign.reviewed_detail_viewed", self.get_object())
        return resp


class ModerationDocuments(APIView):
    permission_classes = [IsModerator]

    def get(self, request, public_id):
        from apps.verification.serializers import DocumentSerializer
        c = get_object_or_404(Campaign, public_id=public_id)
        return Response(DocumentSerializer(c.documents.all(), many=True).data)


class _ModeratorAction(APIView):
    permission_classes = [IsModerator]
    decision = None

    def post(self, request, public_id):
        campaign = get_object_or_404(Campaign, public_id=public_id)
        s = ReviewInputSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        campaign = _run(services.review, campaign, request.user, self.decision,
                        s.validated_data["notes"], s.validated_data.get("checks_performed"))
        return Response(CampaignOwnerSerializer(campaign).data)


class ApproveView(_ModeratorAction):
    decision = "approve"


class RejectView(_ModeratorAction):
    decision = "reject"


class RequestChangesView(_ModeratorAction):
    decision = "request_changes"


class SuspendView(_ModeratorAction):
    decision = "suspend"
