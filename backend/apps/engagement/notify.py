from .models import Notification


def notify(user, kind: str, campaign=None, detail: str = "") -> None:
    Notification.objects.create(user=user, kind=kind, campaign=campaign, detail=detail[:300])
