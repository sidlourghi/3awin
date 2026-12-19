from apps.accounts.models import User
from apps.audit.models import AuditLog
from apps.privacy.models import ConsentRecord, PrivacyRequest
from conftest import add_doc, login

B = "/api/v1"
REG = {"email": "p@example.test", "password": "Str0ng-pass-phrase!", "accept_terms": True}


def test_registration_records_terms_and_marketing_choice(api):
    api.post(f"{B}/auth/register/", REG, format="json")
    u = User.objects.get(email="p@example.test")
    rows = {r.purpose: r.granted for r in ConsentRecord.objects.filter(user=u)}
    assert rows == {"terms": True, "marketing": False}  # marketing is off by default, never forced
    assert api.get(f"{B}/me/privacy/").json() == {"marketing_opt_in": False}


def test_marketing_consent_toggle_is_append_only(api):
    api.post(f"{B}/auth/register/", REG, format="json")
    assert api.patch(f"{B}/me/privacy/", {"marketing_opt_in": True}, format="json").json()["marketing_opt_in"] is True
    api.patch(f"{B}/me/privacy/", {"marketing_opt_in": False}, format="json")
    assert ConsentRecord.objects.filter(purpose="marketing").count() == 3
    assert api.get(f"{B}/me/privacy/").json()["marketing_opt_in"] is False
    assert api.patch(f"{B}/me/privacy/", {"marketing_opt_in": "yes"}, format="json").status_code == 400


def test_cookie_consent_anonymous_stores_no_identity(api):
    r = api.post(f"{B}/privacy/cookie-consent/", {"functional": False, "analytics": True, "version": "v1"}, format="json")
    assert r.status_code == 204
    rows = {c.purpose: c.granted for c in ConsentRecord.objects.all()}
    assert rows == {"cookies_functional": False, "cookies_analytics": True}
    assert all(c.user is None for c in ConsentRecord.objects.all())
    assert api.post(f"{B}/privacy/cookie-consent/", {"functional": True}, format="json").status_code == 400
    # absent or non-boolean values never count as consent
    api.post(f"{B}/privacy/cookie-consent/", {"analytics": "true", "version": "v2"}, format="json")
    assert not ConsentRecord.objects.filter(version="v2", granted=True).exists()


def test_requests_workflow_and_dedup(api, owner):
    login(api, owner)
    r = api.post(f"{B}/me/privacy/requests/", {"type": "correction", "details": "fix name"}, format="json")
    assert r.status_code == 201 and r.json()["status"] == "open"
    again = api.post(f"{B}/me/privacy/requests/", {"type": "correction"}, format="json")
    assert again.status_code == 200 and again.json()["public_id"] == r.json()["public_id"]
    assert PrivacyRequest.objects.count() == 1
    d = api.post(f"{B}/me/privacy/requests/", {"type": "deletion"}, format="json")
    owner.refresh_from_db()
    assert d.status_code == 201 and owner.deletion_requested_at
    assert api.post(f"{B}/me/privacy/requests/", {"type": "bogus"}, format="json").status_code == 400
    assert AuditLog.objects.filter(action="privacy.request_deletion").exists()
    # status cannot be set by the user
    s = api.post(f"{B}/me/privacy/requests/", {"type": "access", "status": "completed"}, format="json").json()
    assert s["status"] == "open"


def test_requests_are_private(api, owner, other):
    login(api, owner)
    api.post(f"{B}/me/privacy/requests/", {"type": "access"}, format="json")
    login(api, other)
    assert api.get(f"{B}/me/privacy/requests/").json() == []
    api.logout()
    assert api.get(f"{B}/me/privacy/requests/").status_code in (401, 403)


def test_export_contains_only_own_data(api, owner, other, make_campaign):
    c = make_campaign(owner)
    add_doc(c)
    make_campaign(other, title="Other's campaign")
    login(api, owner)
    r = api.get(f"{B}/me/privacy/export/")
    body = r.json()
    assert body["profile"]["email"] == owner.email
    assert [x["title"] for x in body["campaigns"]] == ["Test campaign"]
    assert body["campaigns"][0]["documents"][0]["type"] == "identity"
    assert "Other's campaign" not in str(body) and other.email not in str(body)
    assert "attachment" in r["Content-Disposition"] and r["Cache-Control"] == "private, no-store"
    assert "Simulation — no real money" in body["note"]
    assert AuditLog.objects.filter(action="privacy.data_exported").exists()


def test_consent_records_immutable(owner):
    import pytest
    c = ConsentRecord.objects.create(user=owner, purpose="terms", granted=True, version="v")
    c.granted = False
    with pytest.raises(PermissionError):
        c.save()
