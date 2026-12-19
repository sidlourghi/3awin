"""Email verification and password reset. Tokens are signed, time-limited and never logged."""
from django.conf import settings
from django.contrib.auth.tokens import default_token_generator
from django.core import signing
from django.core.mail import send_mail
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode

from .models import User

VERIFY_SALT = "3awin.email-verify"
VERIFY_MAX_AGE = 60 * 60 * 24 * 3


def _link(path: str, **params) -> str:
    q = "&".join(f"{k}={v}" for k, v in params.items())
    return f"{settings.FRONTEND_URL}/{path}?{q}"


def make_verify_token(user: User) -> str:
    return signing.dumps({"u": str(user.public_id), "e": user.email}, salt=VERIFY_SALT)


def send_verification_email(user: User) -> None:
    link = _link("verify-email", token=make_verify_token(user))
    send_mail("Verify your 3AWIN email", f"Confirm your email: {link}\nThis link expires in 3 days.",
              settings.DEFAULT_FROM_EMAIL, [user.email])


def confirm_verify_token(token: str) -> User:
    try:
        data = signing.loads(token, salt=VERIFY_SALT, max_age=VERIFY_MAX_AGE)
        user = User.objects.get(public_id=data["u"], email=data["e"])
    except (signing.BadSignature, User.DoesNotExist, KeyError, ValueError):
        raise ValueError("invalid")
    if not user.email_verified:
        user.email_verified = True
        user.save(update_fields=["email_verified"])
    return user


def send_password_reset(email: str) -> None:
    user = User.objects.filter(email__iexact=email, is_active=True).first()
    if not user:
        return  # no signal about whether the account exists
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    link = _link("reset-password", uid=uid, token=default_token_generator.make_token(user))
    send_mail("Reset your 3AWIN password", f"Reset your password: {link}\nIgnore this if you did not ask.",
              settings.DEFAULT_FROM_EMAIL, [user.email])


def get_user_for_reset(uid: str, token: str) -> User:
    try:
        user = User.objects.get(pk=force_str(urlsafe_base64_decode(uid)), is_active=True)
    except (User.DoesNotExist, ValueError, TypeError, OverflowError):
        raise ValueError("invalid")
    if not default_token_generator.check_token(user, token):
        raise ValueError("invalid")
    return user
