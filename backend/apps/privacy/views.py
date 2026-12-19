from django.utils import timezone
from rest_framework import permissions, serializers, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.audit.models import record

from . import services
from .models import PrivacyRequest, RequestType


class CookieConsentView(APIView):
    """Anonymous-friendly. No authentication class on purpose: no session, no CSRF, nothing identifying is stored."""

    authentication_classes: list = []
    permission_classes = [permissions.AllowAny]
    throttle_scope = "consent"

    def post(self, request):
        version = str(request.data.get("version", ""))[:40]
        if not version:
            return Response({"version": "required"}, status=status.HTTP_400_BAD_REQUEST)
        for purpose, key in (("cookies_functional", "functional"), ("cookies_analytics", "analytics")):
            services.record_consent(None, purpose, request.data.get(key) is True, version)
        return Response(status=status.HTTP_204_NO_CONTENT)


class MyPrivacyView(APIView):
    def get(self, request):
        return Response({"marketing_opt_in": services.current_marketing_consent(request.user)})

    def patch(self, request):
        value = request.data.get("marketing_opt_in")
        if not isinstance(value, bool):
            return Response({"marketing_opt_in": "Must be true or false."}, status=status.HTTP_400_BAD_REQUEST)
        services.record_consent(request.user, "marketing", value, "marketing-draft-0.1")
        return Response({"marketing_opt_in": value})


class RequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = PrivacyRequest
        fields = ["public_id", "type", "details", "status", "created_at", "resolved_at"]
        read_only_fields = ["public_id", "status", "created_at", "resolved_at"]


class PrivacyRequests(APIView):
    throttle_scope = "privacy_request"

    def get(self, request):
        return Response(RequestSerializer(request.user.privacy_requests.all(), many=True).data)

    def post(self, request):
        s = RequestSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        # one open request per type is enough; repeating returns the existing one
        existing = request.user.privacy_requests.filter(type=s.validated_data["type"], status__in=["open", "in_progress"]).first()
        if existing:
            return Response(RequestSerializer(existing).data)
        obj = s.save(user=request.user)
        if obj.type == RequestType.DELETION:
            request.user.deletion_requested_at = timezone.now()
            request.user.save(update_fields=["deletion_requested_at"])
        record(request.user, f"privacy.request_{obj.type}", obj)
        return Response(RequestSerializer(obj).data, status=status.HTTP_201_CREATED)


class ExportView(APIView):
    throttle_scope = "privacy_request"

    def get(self, request):
        record(request.user, "privacy.data_exported", request.user)
        resp = Response(services.export_user_data(request.user))
        resp["Content-Disposition"] = 'attachment; filename="3awin-my-data.json"'
        resp["Cache-Control"] = "private, no-store"
        return resp
