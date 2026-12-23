from apps.audit.models import AuditLog
from apps.campaigns.models import Status
from apps.contributions import services as csvc
from apps.engagement.models import Notification
from conftest import login

B = "/api/v1"


def test_owner_posts_update_public_reads_backers_notified(api, owner, other, make_campaign):
    c = make_campaign(owner, status=Status.ACTIVE)
    contrib, _ = csvc.initiate(c, other, "1000", "key-backer001")
    csvc.confirm(contrib, other, "success")
    login(api, owner)
    r = api.post(f"{B}/me/campaigns/{c.public_id}/updates/", {"title": "Thanks", "body": "We bought the books."}, format="json")
    assert r.status_code == 201
    api.logout()
    assert api.get(f"{B}/campaigns/{c.public_id}/updates/").json()[0]["title"] == "Thanks"
    n = Notification.objects.get(user=other)
    assert n.kind == "campaign_update" and n.campaign == c
    assert AuditLog.objects.filter(action="campaign.update_posted").exists()


def test_updates_rules(api, owner, other, make_campaign):
    c = make_campaign(owner, status=Status.DRAFT)
    login(api, owner)
    assert api.post(f"{B}/me/campaigns/{c.public_id}/updates/", {"title": "t", "body": "b"}, format="json").status_code == 400
    live = make_campaign(owner, status=Status.ACTIVE)
    login(api, other)
    assert api.post(f"{B}/me/campaigns/{live.public_id}/updates/", {"title": "t", "body": "b"}, format="json").status_code == 404
    api.logout()
    assert api.get(f"{B}/campaigns/{c.public_id}/updates/").status_code == 404  # not public


def test_moderation_decision_notifies_owner_privately(api, owner, other, moderator, make_campaign):
    c = make_campaign(owner, status=Status.PENDING_REVIEW)
    login(api, moderator)
    api.post(f"{B}/moderation/campaigns/{c.public_id}/request-changes/", {"notes": "add estimate"}, format="json")
    login(api, owner)
    body = api.get(f"{B}/me/notifications/").json()
    assert body["unread"] == 1 and body["results"][0]["kind"] == "campaign_request_changes"
    assert body["results"][0]["detail"] == "add estimate"
    login(api, other)
    assert api.get(f"{B}/me/notifications/").json() == {"unread": 0, "results": []}
    login(api, owner)
    assert api.post(f"{B}/me/notifications/").status_code == 204
    assert api.get(f"{B}/me/notifications/").json()["unread"] == 0


def test_report_flow(api, owner, other, moderator, make_campaign):
    c = make_campaign(owner, status=Status.ACTIVE)
    assert api.post(f"{B}/campaigns/{c.public_id}/report/", {"reason": "fraud"}, format="json").status_code in (401, 403)
    login(api, owner)
    assert api.post(f"{B}/campaigns/{c.public_id}/report/", {"reason": "fraud"}, format="json").status_code == 400
    login(api, other)
    r = api.post(f"{B}/campaigns/{c.public_id}/report/", {"reason": "fraud", "details": "photos look stolen"}, format="json")
    assert r.status_code == 201 and "reporter" not in r.json()
    assert api.post(f"{B}/campaigns/{c.public_id}/report/", {"reason": "fraud"}, format="json").status_code == 200  # no duplicates
    assert api.post(f"{B}/campaigns/{c.public_id}/report/", {"reason": "bogus"}, format="json").status_code == 400
    assert api.get(f"{B}/moderation/reports/").status_code == 403
    login(api, moderator)
    q = api.get(f"{B}/moderation/reports/").json()["results"]
    assert len(q) == 1 and q[0]["reporter"] == other.email
    rid = q[0]["public_id"]
    assert api.post(f"{B}/moderation/reports/{rid}/resolve/", {"status": "bogus"}, format="json").status_code == 400
    assert api.post(f"{B}/moderation/reports/{rid}/resolve/", {"status": "actioned", "note": "suspended"}, format="json").json()["status"] == "actioned"
    assert api.post(f"{B}/moderation/reports/{rid}/resolve/", {"status": "dismissed"}, format="json").status_code == 400  # already resolved
    assert api.get(f"{B}/moderation/reports/").json()["count"] == 0
    assert AuditLog.objects.filter(action="report.actioned").exists()


def test_cannot_report_unpublished_campaign(api, owner, other, make_campaign):
    c = make_campaign(owner, status=Status.DRAFT)
    login(api, other)
    assert api.post(f"{B}/campaigns/{c.public_id}/report/", {"reason": "fraud"}, format="json").status_code == 404
