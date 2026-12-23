from django.contrib.auth import login, logout
from django.middleware.csrf import get_token
from django.utils import timezone
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.audit.models import record

from django.contrib.auth import password_validation
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework.exceptions import ValidationError

from . import emailflows
from .serializers import LoginSerializer, MeSerializer, RegisterSerializer


class CsrfView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response({"csrfToken": get_token(request)})


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_scope = "register"

    def post(self, request):
        s = RegisterSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        user = s.save()
        from apps.privacy.models import TERMS_VERSION
        from apps.privacy.services import record_consent
        record_consent(user, "terms", True, TERMS_VERSION)
        record_consent(user, "marketing", bool(s.validated_data.get("marketing_opt_in")), "marketing-draft-0.1")
        emailflows.send_verification_email(user)
        login(request, user, backend="django.contrib.auth.backends.ModelBackend")
        return Response(MeSerializer(user).data, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_scope = "login"

    def post(self, request):
        s = LoginSerializer(data=request.data, context={"request": request})
        s.is_valid(raise_exception=True)
        login(request, s.validated_data["user"])
        return Response(MeSerializer(s.validated_data["user"]).data)


class LogoutView(APIView):
    def post(self, request):
        logout(request)
        return Response(status=status.HTTP_204_NO_CONTENT)


class MeView(APIView):
    def get(self, request):
        return Response(MeSerializer(request.user).data)

    def patch(self, request):
        s = MeSerializer(request.user, data=request.data, partial=True)
        s.is_valid(raise_exception=True)
        s.save()
        return Response(s.data)


class DeletionRequestView(APIView):
    """Account deletion request. Recorded for staff follow-up; no data is destroyed here."""

    def post(self, request):
        request.user.deletion_requested_at = timezone.now()
        request.user.save(update_fields=["deletion_requested_at"])
        record(request.user, "account.deletion_requested", request.user)
        return Response(status=status.HTTP_202_ACCEPTED)


class VerifyEmailRequestView(APIView):
    throttle_scope = "email"

    def post(self, request):
        if not request.user.email_verified:
            emailflows.send_verification_email(request.user)
        return Response(status=status.HTTP_202_ACCEPTED)


class VerifyEmailConfirmView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_scope = "email"

    def post(self, request):
        try:
            user = emailflows.confirm_verify_token(str(request.data.get("token", "")))
        except ValueError:
            raise ValidationError({"token": "Invalid or expired link."})
        record(user, "account.email_verified", user)
        return Response({"email_verified": True})


class PasswordResetRequestView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_scope = "password_reset"

    def post(self, request):
        email = str(request.data.get("email", "")).strip()
        if email:
            emailflows.send_password_reset(email)
        return Response(status=status.HTTP_202_ACCEPTED)  # same answer whether or not the account exists


class PasswordResetConfirmView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_scope = "password_reset"

    def post(self, request):
        try:
            user = emailflows.get_user_for_reset(str(request.data.get("uid", "")), str(request.data.get("token", "")))
        except ValueError:
            raise ValidationError({"token": "Invalid or expired link."})
        password = str(request.data.get("new_password", ""))
        try:
            password_validation.validate_password(password, user)
        except DjangoValidationError as e:
            raise ValidationError({"new_password": e.messages})
        user.set_password(password)
        user.save(update_fields=["password"])
        record(user, "account.password_reset", user)
        return Response({"ok": True})
