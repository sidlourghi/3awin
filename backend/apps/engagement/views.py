from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import IntegrityError, transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import serializers, status
from rest_framework.exceptions import ValidationError
from rest_framework.generics import ListAPIView
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.audit.models import record
from apps.campaigns.models import Campaign, Status
from apps.campaigns.permissions import IsModerator
from apps.contributions.models import ContributionStatus

from .models import CampaignUpdate, Notification, Report, ReportStatus
from .notify import notify


class UpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = CampaignUpdate
        fields = ["public_id", "title", "body", "created_at"]
        read_only_fields = ["public_id", "created_at"]


class PublicUpdates(ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = UpdateSerializer
    pagination_class = None

    def get_queryset(self):
        c = get_object_or_404(Campaign.objects.public(), public_id=self.kwargs["public_id"])
        return c.updates.all()


class OwnerUpdates(APIView):
    throttle_scope = "campaign_write"

    def post(self, request, public_id):
        c = get_object_or_404(Campaign, public_id=public_id, owner=request.user)
        if c.status not in (Status.ACTIVE, Status.COMPLETED):
            raise ValidationError("Updates can be posted only on live campaigns.")
        s = UpdateSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        with transaction.atomic():
            u = s.save(campaign=c)
            record(request.user, "campaign.update_posted", c, update=str(u.public_id))
            backers = {x.contributor for x in c.contributions.filter(status=ContributionStatus.SUCCEEDED).select_related("contributor")}
            for b in backers:
                notify(b, "campaign_update", c, u.title)
        return Response(UpdateSerializer(u).data, status=status.HTTP_201_CREATED)


class NotificationSerializer(serializers.ModelSerializer):
    campaign = serializers.UUIDField(source="campaign.public_id", read_only=True, default=None)
    campaign_title = serializers.CharField(source="campaign.title", read_only=True, default=None)

    class Meta:
        model = Notification
        fields = ["id", "kind", "campaign", "campaign_title", "detail", "created_at", "read_at"]


class MyNotifications(APIView):
    def get(self, request):
        qs = Notification.objects.filter(user=request.user).select_related("campaign")
        return Response({"unread": qs.filter(read_at__isnull=True).count(), "results": NotificationSerializer(qs[:50], many=True).data})

    def post(self, request):
        """Mark all of the caller's notifications as read."""
        Notification.objects.filter(user=request.user, read_at__isnull=True).update(read_at=timezone.now())
        return Response(status=status.HTTP_204_NO_CONTENT)


class ReportSerializer(serializers.ModelSerializer):
    campaign = serializers.UUIDField(source="campaign.public_id", read_only=True)
    campaign_title = serializers.CharField(source="campaign.title", read_only=True)
    reporter = serializers.EmailField(source="reporter.email", read_only=True)

    class Meta:
        model = Report
        fields = ["public_id", "campaign", "campaign_title", "reporter", "reason", "details", "status", "staff_note", "created_at"]
        read_only_fields = fields


class ReportInput(serializers.Serializer):
    reason = serializers.ChoiceField(choices=Report._meta.get_field("reason").choices)
    details = serializers.CharField(required=False, allow_blank=True, max_length=2000)


class CreateReport(APIView):
    throttle_scope = "report"

    def post(self, request, public_id):
        c = get_object_or_404(Campaign.objects.public(), public_id=public_id)
        if c.owner_id == request.user.id:
            raise ValidationError("You cannot report your own campaign.")
        s = ReportInput(data=request.data)
        s.is_valid(raise_exception=True)
        try:
            with transaction.atomic():
                r = Report.objects.create(campaign=c, reporter=request.user, **s.validated_data)
                record(request.user, "report.created", c, reason=r.reason)
        except IntegrityError:
            return Response({"detail": "You already have an open report for this campaign."}, status=status.HTTP_200_OK)
        return Response({"public_id": str(r.public_id), "status": r.status}, status=status.HTTP_201_CREATED)  # reporter identity is never returned publicly


class ReportQueue(ListAPIView):
    permission_classes = [IsModerator]
    serializer_class = ReportSerializer

    def get_queryset(self):
        st = self.request.query_params.get("status", ReportStatus.OPEN)
        qs = Report.objects.select_related("campaign", "reporter")
        return qs if st == "all" else qs.filter(status=st)


class ResolveReport(APIView):
    permission_classes = [IsModerator]

    def post(self, request, public_id):
        r = get_object_or_404(Report, public_id=public_id)
        new = request.data.get("status")
        if new not in (ReportStatus.ACTIONED, ReportStatus.DISMISSED) or r.status != ReportStatus.OPEN:
            raise ValidationError("Choose 'actioned' or 'dismissed' for an open report.")
        r.status, r.staff_note, r.resolved_at = new, str(request.data.get("note", ""))[:2000], timezone.now()
        r.save(update_fields=["status", "staff_note", "resolved_at"])
        record(request.user, f"report.{new}", r.campaign, report=str(r.public_id))
        return Response(ReportSerializer(r).data)
