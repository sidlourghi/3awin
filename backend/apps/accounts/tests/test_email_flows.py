import re

from django.core import mail

from apps.accounts.models import User

BASE = "/api/v1/auth"
GOOD = {"email": "n@example.test", "password": "Str0ng-pass-phrase!", "accept_terms": True}


def _param(body, name):
    return re.search(name + r"=([^\s&]+)", body).group(1)


def test_verification_flow(api):
    api.post(f"{BASE}/register/", GOOD, format="json")
    u = User.objects.get(email="n@example.test")
    assert not u.email_verified and len(mail.outbox) == 1
    token = _param(mail.outbox[0].body, "token")
    api.post(f"{BASE}/logout/")
    assert api.post(f"{BASE}/verify-email/confirm/", {"token": token}, format="json").status_code == 200
    u.refresh_from_db()
    assert u.email_verified


def test_bad_verification_token(api, db):
    assert api.post(f"{BASE}/verify-email/confirm/", {"token": "garbage"}, format="json").status_code == 400


def test_token_invalid_after_email_change(api):
    api.post(f"{BASE}/register/", GOOD, format="json")
    token = _param(mail.outbox[0].body, "token")
    User.objects.filter(email="n@example.test").update(email="changed@example.test")
    assert api.post(f"{BASE}/verify-email/confirm/", {"token": token}, format="json").status_code == 400


def test_password_reset_flow(api, db):
    User.objects.create_user("r@example.test", "Old-pass-phrase-1!")
    assert api.post(f"{BASE}/password-reset/", {"email": "r@example.test"}, format="json").status_code == 202
    body = mail.outbox[0].body
    data = {"uid": _param(body, "uid"), "token": _param(body, "token"), "new_password": "New-pass-phrase-2!"}
    assert api.post(f"{BASE}/password-reset/confirm/", {**data, "new_password": "123"}, format="json").status_code == 400
    assert api.post(f"{BASE}/password-reset/confirm/", data, format="json").status_code == 200
    # token is single-use: password change invalidates it
    assert api.post(f"{BASE}/password-reset/confirm/", data, format="json").status_code == 400
    assert api.post(f"{BASE}/login/", {"email": "r@example.test", "password": "New-pass-phrase-2!"}, format="json").status_code == 200


def test_reset_does_not_reveal_accounts(api, db):
    r = api.post(f"{BASE}/password-reset/", {"email": "nobody@example.test"}, format="json")
    assert r.status_code == 202 and len(mail.outbox) == 0
