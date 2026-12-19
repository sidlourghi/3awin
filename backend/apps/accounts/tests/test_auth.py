import pytest

from apps.accounts.models import User

BASE = "/api/v1/auth"
GOOD = {"email": "New@Example.test", "password": "Str0ng-pass-phrase!", "accept_terms": True}


def test_register_login_logout(api):
    r = api.post(f"{BASE}/register/", GOOD, format="json")
    assert r.status_code == 201
    assert r.json()["role"] == "user" and r.json()["email"] == "new@example.test"
    assert api.get(f"{BASE}/me/").status_code == 200
    assert api.post(f"{BASE}/logout/").status_code == 204
    assert api.get(f"{BASE}/me/").status_code in (401, 403)
    assert api.post(f"{BASE}/login/", {"email": "new@example.test", "password": GOOD["password"]}, format="json").status_code == 200


def test_cannot_self_assign_role(api):
    r = api.post(f"{BASE}/register/", {**GOOD, "role": "admin", "is_staff": True}, format="json")
    assert r.status_code == 201
    u = User.objects.get(email="new@example.test")
    assert u.role == "user" and not u.is_staff
    r = api.patch(f"{BASE}/me/", {"role": "admin"}, format="json")
    assert User.objects.get(pk=u.pk).role == "user"


def test_terms_required_marketing_not(api):
    assert api.post(f"{BASE}/register/", {**GOOD, "accept_terms": False}, format="json").status_code == 400
    assert api.post(f"{BASE}/register/", GOOD, format="json").status_code == 201  # no marketing flag needed


def test_weak_and_duplicate(api, db):
    assert api.post(f"{BASE}/register/", {**GOOD, "password": "12345678"}, format="json").status_code == 400
    api.post(f"{BASE}/register/", GOOD, format="json")
    api.post(f"{BASE}/logout/")
    assert api.post(f"{BASE}/register/", GOOD, format="json").status_code == 400


def test_bad_login(api, db):
    User.objects.create_user("a@example.test", "Str0ng-pass-phrase!")
    assert api.post(f"{BASE}/login/", {"email": "a@example.test", "password": "wrong"}, format="json").status_code == 400


def test_password_hashed_with_argon2(db):
    u = User.objects.create_user("h@example.test", "Str0ng-pass-phrase!")
    assert u.password.startswith("argon2")


def test_deletion_request_audited(api):
    from apps.audit.models import AuditLog
    api.post(f"{BASE}/register/", GOOD, format="json")
    assert api.post(f"{BASE}/deletion-request/").status_code == 202
    assert AuditLog.objects.filter(action="account.deletion_requested").exists()


def test_login_rate_limited(api, db):
    codes = [api.post(f"{BASE}/login/", {"email": "a@example.test", "password": "x"}, format="json").status_code
             for _ in range(12)]
    assert 429 in codes
