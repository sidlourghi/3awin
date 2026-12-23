from django.core.exceptions import PermissionDenied as DjangoPermissionDenied
from django.core.exceptions import ValidationError as DjangoValidationError
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.exceptions import APIException, PermissionDenied, ValidationError
from rest_framework.generics import ListAPIView
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.campaigns.models import Campaign

from . import services
from .models import Contribution
from .providers import SIMULATION_LABEL
from .serializers import ContributionSerializer, ReceiptSerializer


class ConflictError(APIException):
    status_code = 409
    default_detail = "Conflict."


def _run(fn, *a):
    try:
        return fn(*a)
    except DjangoPermissionDenied as e:
        raise PermissionDenied(str(e))
    except DjangoValidationError as e:
        raise ValidationError(e.messages)
    except services.Conflict as e:
        raise ConflictError(str(e))


def _own(request, public_id):
    # 404 (not 403) for other people's contributions
    return get_object_or_404(Contribution.objects.select_related("campaign"),
                             public_id=public_id, contributor=request.user)


class CreateContribution(APIView):
    """POST {amount} with an `Idempotency-Key` header. Only `amount` is read from the body."""

    throttle_scope = "contribution"

    def post(self, request, public_id):
        campaign = get_object_or_404(Campaign.objects.public(), public_id=public_id)
        key = request.headers.get("Idempotency-Key", "")
        c, created = _run(services.initiate, campaign, request.user, request.data.get("amount"), key)
        return Response(ContributionSerializer(c).data,
                        status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)


class ConfirmContribution(APIView):
    """Sandbox confirmation. outcome: 'success' | 'failure' (simulated; no money moves)."""

    throttle_scope = "contribution"

    def post(self, request, public_id):
        c = _own(request, public_id)
        outcome = str(request.data.get("outcome", "success"))
        if outcome not in ("success", "failure"):
            raise ValidationError({"outcome": "Must be 'success' or 'failure'."})
        return Response(ContributionSerializer(_run(services.confirm, c, request.user, outcome)).data)


class CancelContribution(APIView):
    throttle_scope = "contribution"

    def post(self, request, public_id):
        c = _own(request, public_id)
        return Response(ContributionSerializer(_run(services.cancel, c, request.user)).data)


class MyContributions(ListAPIView):
    serializer_class = ContributionSerializer

    def get_queryset(self):
        return Contribution.objects.filter(contributor=self.request.user).select_related("campaign")

    def list(self, request, *a, **kw):
        resp = super().list(request, *a, **kw)
        resp.data["simulation_notice"] = SIMULATION_LABEL
        return resp


class Receipt(APIView):
    def get(self, request, public_id):
        return Response(ReceiptSerializer(_own(request, public_id)).data)
