import pytest
from django.core.exceptions import PermissionDenied, ValidationError

from apps.audit.models import AuditLog
from apps.campaigns import services
from apps.campaigns.models import Status
from conftest import add_doc, login

BASE = "/api/v1"
CHECKS = {"checks_performed": ["identity document reviewed"], "notes": "ok"}


def test_categories_seeded(api):
    r = api.get(f"{BASE}/categories/")
    assert {c["slug"] for c in r.json()} == {"healthcare", "humanitarian", "education", "business", "community", "other"}


def test_draft_not_public(api, owner, make_campaign):
    c = make_campaign(owner)
    assert api.get(f"{BASE}/campaigns/").json()["count"] == 0
    assert api.get(f"{BASE}/campaigns/{c.public_id}/").status_code == 404


def test_owner_cannot_set_status_via_api(api, owner):
    login(api, owner)
    r = api.post(f"{BASE}/me/campaigns/", {"title": "t", "summary": "s", "description": "d", "category": "other",
                                           "wilaya_code": 16, "goal_amount": 5000, "status": "active"}, format="json")
    assert r.status_code == 201 and r.json()["status"] == "draft"
    r2 = api.patch(f"{BASE}/me/campaigns/{r.json()['public_id']}/", {"status": "approved"}, format="json")
    assert r2.json()["status"] == "draft"


def test_full_happy_path_and_audit(api, owner, moderator, make_campaign):
    c = make_campaign(owner)
    add_doc(c)
    login(api, owner)
    assert api.post(f"{BASE}/me/campaigns/{c.public_id}/submit/").json()["status"] == "pending_review"
    login(api, moderator)
    r = api.post(f"{BASE}/moderation/campaigns/{c.public_id}/approve/", CHECKS, format="json")
    assert r.status_code == 200 and r.json()["status"] == "approved"
    pub = api.get(f"{BASE}/campaigns/{c.public_id}/").json()
    assert pub["verification_checks"] == ["identity document reviewed"]
    assert "owner" not in pub and "reviews" not in pub
    assert pub["simulation_notice"] == "Simulation — no real money"
    assert pub["raised_amount"] == "0.00"
    login(api, owner)
    assert api.post(f"{BASE}/me/campaigns/{c.public_id}/launch/").json()["status"] == "active"
    actions = set(AuditLog.objects.values_list("action", flat=True))
    assert {"campaign.submitted", "campaign.approve", "campaign.launched"} <= actions


def test_unverified_campaign_cannot_be_approved_or_published(api, owner, moderator, make_campaign):
    c = make_campaign(owner)  # draft
    login(api, moderator)
    assert api.post(f"{BASE}/moderation/campaigns/{c.public_id}/approve/", CHECKS, format="json").status_code == 400
    c.refresh_from_db()
    assert c.status == Status.DRAFT
    c.status = Status.PENDING_REVIEW
    c.save()
    r = api.post(f"{BASE}/moderation/campaigns/{c.public_id}/approve/", {"notes": "ok"}, format="json")
    assert r.status_code == 400  # no verification checks listed
    login(api, owner)
    assert api.post(f"{BASE}/me/campaigns/{c.public_id}/launch/").status_code == 400


def test_owner_cannot_approve_own_campaign(owner, make_campaign):
    owner.role = "moderator"
    owner.save()
    c = make_campaign(owner, status=Status.PENDING_REVIEW)
    with pytest.raises(PermissionDenied):
        services.review(c, owner, "approve", "self", ["x"])


def test_regular_user_cannot_use_moderation_api(api, other, owner, make_campaign):
    c = make_campaign(owner, status=Status.PENDING_REVIEW)
    login(api, other)
    assert api.get(f"{BASE}/moderation/campaigns/").status_code == 403
    assert api.post(f"{BASE}/moderation/campaigns/{c.public_id}/approve/", CHECKS, format="json").status_code == 403


def test_anonymous_cannot_use_private_endpoints(api):
    assert api.get(f"{BASE}/me/campaigns/").status_code in (401, 403)
    assert api.get(f"{BASE}/moderation/campaigns/").status_code in (401, 403)


def test_idor_other_users_campaign(api, other, owner, make_campaign):
    c = make_campaign(owner)
    login(api, other)
    assert api.get(f"{BASE}/me/campaigns/{c.public_id}/").status_code == 404
    assert api.patch(f"{BASE}/me/campaigns/{c.public_id}/", {"title": "x"}, format="json").status_code == 404
    assert api.post(f"{BASE}/me/campaigns/{c.public_id}/submit/").status_code == 404
    assert api.get(f"{BASE}/me/campaigns/").json()["count"] == 0


def test_business_requires_no_equity_ack(owner, make_campaign):
    c = make_campaign(owner, category="business")
    with pytest.raises(ValidationError):
        services.submit(c, owner)
    c.no_equity_acknowledged = True
    c.save()
    add_doc(c)
    assert services.submit(c, owner).status == Status.PENDING_REVIEW


def test_needs_changes_loop_and_edit_lock(api, owner, moderator, make_campaign):
    c = make_campaign(owner, status=Status.PENDING_REVIEW)
    login(api, owner)
    assert api.patch(f"{BASE}/me/campaigns/{c.public_id}/", {"title": "x"}, format="json").status_code == 400
    login(api, moderator)
    r = api.post(f"{BASE}/moderation/campaigns/{c.public_id}/request-changes/", {"notes": "fix"}, format="json")
    assert r.json()["status"] == "needs_changes"
    login(api, owner)
    assert api.patch(f"{BASE}/me/campaigns/{c.public_id}/", {"title": "new"}, format="json").status_code == 200
    add_doc(c)
    assert api.post(f"{BASE}/me/campaigns/{c.public_id}/submit/").json()["status"] == "pending_review"


def test_reject_needs_reason(api, owner, moderator, make_campaign):
    c = make_campaign(owner, status=Status.PENDING_REVIEW)
    login(api, moderator)
    assert api.post(f"{BASE}/moderation/campaigns/{c.public_id}/reject/", {"notes": "  "}, format="json").status_code == 400


def test_validation_bounds(api, owner):
    login(api, owner)
    base = {"title": "t", "summary": "s", "description": "d", "category": "other"}
    assert api.post(f"{BASE}/me/campaigns/", {**base, "wilaya_code": 70, "goal_amount": 5000}, format="json").status_code == 400
    assert api.post(f"{BASE}/me/campaigns/", {**base, "wilaya_code": 16, "goal_amount": 10}, format="json").status_code == 400
    assert api.post(f"{BASE}/me/campaigns/", {**base, "wilaya_code": 16, "goal_amount": "1e3"}, format="json").status_code in (201, 400)


def test_search_filters(api, owner, make_campaign):
    make_campaign(owner, status=Status.ACTIVE, title="Alpha", wilaya_code=16)
    make_campaign(owner, status=Status.ACTIVE, title="Beta", wilaya_code=31, category="education")
    assert api.get(f"{BASE}/campaigns/?wilaya=31").json()["count"] == 1
    assert api.get(f"{BASE}/campaigns/?category=education").json()["count"] == 1
    assert api.get(f"{BASE}/campaigns/?q=alph").json()["count"] == 1


def test_audit_log_immutable(owner):
    from apps.audit.models import record
    e = record(owner, "x", owner)
    with pytest.raises(PermissionError):
        e.delete()
    e.action = "y"
    with pytest.raises(PermissionError):
        e.save()
