from apps.audit.models import AuditLog
from apps.campaigns.models import Status
from conftest import add_doc, login

B = "/api/v1/moderation/campaigns"


def test_queue_default_and_status_filter(api, owner, moderator, make_campaign):
    make_campaign(owner, status=Status.PENDING_REVIEW, title="P")
    make_campaign(owner, status=Status.ACTIVE, title="A")
    login(api, moderator)
    assert [c["title"] for c in api.get(f"{B}/").json()["results"]] == ["P"]
    assert api.get(f"{B}/?status=active").json()["count"] == 1
    assert api.get(f"{B}/?status=all").json()["count"] == 2
    assert api.get(f"{B}/?status=bogus").status_code == 400


def test_detail_has_owner_documents_history_and_no_file_paths(api, owner, moderator, make_campaign):
    c = make_campaign(owner, status=Status.PENDING_REVIEW)
    add_doc(c)
    login(api, moderator)
    api.post(f"{B}/{c.public_id}/request-changes/", {"notes": "need more"}, format="json")
    body = api.get(f"{B}/{c.public_id}/").json()
    assert body["owner"]["email"] == owner.email
    assert len(body["documents"]) == 1 and "file" not in body["documents"][0]
    assert body["reviews"][0]["decision"] == "request_changes" and body["reviews"][0]["reviewer"] == moderator.email
    assert any(a["action"] == "campaign.request_changes" for a in body["audit_trail"])
    assert "evidence/" not in str(body)


def test_documents_endpoint_and_view_is_audited(api, owner, moderator, make_campaign):
    c = make_campaign(owner)
    add_doc(c)
    login(api, moderator)
    assert len(api.get(f"{B}/{c.public_id}/documents/").json()) == 1
    api.get(f"{B}/{c.public_id}/")
    assert AuditLog.objects.filter(action="campaign.reviewed_detail_viewed").exists()


def test_regular_users_and_owners_blocked(api, owner, other, make_campaign):
    c = make_campaign(owner, status=Status.PENDING_REVIEW)
    for u in (owner, other):
        login(api, u)
        assert api.get(f"{B}/").status_code == 403
        assert api.get(f"{B}/{c.public_id}/").status_code == 403
        assert api.get(f"{B}/{c.public_id}/documents/").status_code == 403
    api.logout()
    assert api.get(f"{B}/{c.public_id}/").status_code in (401, 403)


def test_suspend_active_campaign(api, owner, moderator, make_campaign):
    c = make_campaign(owner, status=Status.ACTIVE)
    login(api, moderator)
    assert api.post(f"{B}/{c.public_id}/suspend/", {"notes": "reported"}, format="json").json()["status"] == "suspended"
    assert api.get(f"/api/v1/campaigns/{c.public_id}/").status_code == 404
