import threading
from decimal import Decimal

import pytest
from django.db import connection

from apps.audit.models import AuditLog
from apps.campaigns.models import Status
from apps.contributions import services
from apps.contributions.models import Contribution
from apps.contributions.providers import SIMULATION_LABEL, SandboxProvider, get_provider
from conftest import login

BASE = "/api/v1"


@pytest.fixture
def active(owner, make_campaign):
    return make_campaign(owner, status=Status.ACTIVE)


def contribute(api, campaign, amount="1000.00", key="key-00000001"):
    return api.post(f"{BASE}/campaigns/{campaign.public_id}/contributions/", {"amount": amount},
                    format="json", HTTP_IDEMPOTENCY_KEY=key)


def confirm(api, c, outcome="success"):
    return api.post(f"{BASE}/contributions/{c['public_id']}/confirm/", {"outcome": outcome}, format="json")


def test_success_flow_receipt_and_labels(api, active, other):
    login(api, other)
    r = contribute(api, active)
    assert r.status_code == 201
    c = r.json()
    assert c["status"] == "pending" and c["is_simulation"] is True and c["simulation_notice"] == SIMULATION_LABEL
    ok = confirm(api, c)
    assert ok.status_code == 200 and ok.json()["status"] == "succeeded"
    assert ok.json()["simulation_notice"] == "Simulation — no real money"
    rec = api.get(f"{BASE}/contributions/{c['public_id']}/receipt/").json()
    assert rec["amount"] == "1000.00" and rec["currency"] == "DZD" and rec["provider"] == "sandbox"
    assert rec["simulation_notice"] == SIMULATION_LABEL and "No funds were collected" in rec["note"]
    assert rec["reference"].startswith("sbx_")
    hist = api.get(f"{BASE}/me/contributions/").json()
    assert hist["count"] == 1 and hist["simulation_notice"] == SIMULATION_LABEL
    pub = api.get(f"{BASE}/campaigns/{active.public_id}/").json()
    assert pub["raised_amount"] == "1000.00" and pub["contribution_count"] == 1
    assert pub["raised_label"] == SIMULATION_LABEL


def test_totals_only_count_succeeded(api, active, other, db):
    login(api, other)
    a = contribute(api, active, "500.00", "key-aaaaaaaa").json()
    b = contribute(api, active, "700.50", "key-bbbbbbbb").json()
    c = contribute(api, active, "300.00", "key-cccccccc").json()
    d = contribute(api, active, "100.00", "key-dddddddd").json()
    confirm(api, a)
    confirm(api, b)
    confirm(api, c, "failure")
    api.post(f"{BASE}/contributions/{d['public_id']}/cancel/")
    assert services.campaign_totals(active) == {"amount": Decimal("1200.50"), "count": 2}
    assert api.get(f"{BASE}/campaigns/{active.public_id}/").json()["raised_amount"] == "1200.50"


def test_failed_and_cancelled_states(api, active, other):
    login(api, other)
    c = contribute(api, active, key="key-failfail").json()
    assert confirm(api, c, "failure").json()["status"] == "failed"
    assert confirm(api, c, "success").status_code == 409  # cannot flip a failed contribution
    assert api.post(f"{BASE}/contributions/{c['public_id']}/cancel/").status_code == 409
    p = contribute(api, active, key="key-cancel01").json()
    assert api.post(f"{BASE}/contributions/{p['public_id']}/cancel/").json()["status"] == "cancelled"
    assert api.post(f"{BASE}/contributions/{p['public_id']}/cancel/").json()["status"] == "cancelled"  # idempotent
    assert confirm(api, p).status_code == 409


def test_duplicate_confirmation_returns_existing_result(api, active, other):
    login(api, other)
    c = contribute(api, active).json()
    first = confirm(api, c).json()
    second = confirm(api, c)
    assert second.status_code == 200 and second.json() == first
    assert services.campaign_totals(active)["count"] == 1
    assert AuditLog.objects.filter(action="contribution.succeeded").count() == 1


def test_idempotent_create(api, active, other):
    login(api, other)
    r1 = contribute(api, active)
    r2 = contribute(api, active)
    assert r1.status_code == 201 and r2.status_code == 200 and r1.json()["public_id"] == r2.json()["public_id"]
    assert Contribution.objects.count() == 1
    assert contribute(api, active, "2000.00").status_code == 409  # same key, different amount


def test_same_key_other_user_is_separate(api, active, other, moderator):
    login(api, other)
    contribute(api, active)
    login(api, moderator)
    assert contribute(api, active).status_code == 201
    assert Contribution.objects.count() == 2


def test_idempotency_key_required(api, active, other):
    login(api, other)
    assert api.post(f"{BASE}/campaigns/{active.public_id}/contributions/", {"amount": "1000"}, format="json").status_code == 400
    assert contribute(api, active, key="short").status_code == 400


@pytest.mark.parametrize("amount", ["0", "-5", "99.99", "1000000.01", "abc", "1e3", "NaN", "Infinity", "10.005", None, "", 1000.5, True])
def test_invalid_amounts(api, active, other, amount):
    login(api, other)
    assert contribute(api, active, amount).status_code == 400
    assert Contribution.objects.count() == 0


def test_integer_and_decimal_string_amounts(api, active, other):
    login(api, other)
    assert contribute(api, active, 250, "key-intamt01").json()["amount"] == "250.00"
    assert contribute(api, active, "99999999.00", "key-big00001").status_code == 400


def test_client_cannot_inject_fields(api, active, other):
    login(api, other)
    r = api.post(f"{BASE}/campaigns/{active.public_id}/contributions/",
                 {"amount": "1000", "status": "succeeded", "is_simulation": False, "currency": "EUR",
                  "contributor": 1, "provider": "real"}, format="json", HTTP_IDEMPOTENCY_KEY="key-inject01")
    c = Contribution.objects.get()
    assert r.json()["status"] == "pending" and c.is_simulation and c.currency == "DZD" and c.provider == "sandbox"


def test_only_active_campaigns_accept_contributions(api, owner, other, make_campaign):
    login(api, other)
    for st in (Status.DRAFT, Status.PENDING_REVIEW, Status.SUSPENDED, Status.CANCELLED):
        c = make_campaign(owner, status=st)
        assert contribute(api, c).status_code == 404  # not publicly visible
    for st in (Status.APPROVED, Status.COMPLETED):
        c = make_campaign(owner, status=st)
        assert contribute(api, c, key=f"key-{st}-00000").status_code == 400


def test_owner_cannot_contribute_to_own_campaign(api, active, owner):
    login(api, owner)
    assert contribute(api, active).status_code == 403


def test_auth_and_ownership(api, active, other, moderator):
    assert contribute(api, active).status_code in (401, 403)
    login(api, other)
    c = contribute(api, active).json()
    login(api, moderator)  # a different user, even staff
    assert confirm(api, c).status_code == 404
    assert api.post(f"{BASE}/contributions/{c['public_id']}/cancel/").status_code == 404
    assert api.get(f"{BASE}/contributions/{c['public_id']}/receipt/").status_code == 404
    assert api.get(f"{BASE}/me/contributions/").json()["count"] == 0


def test_campaign_owner_cannot_alter_or_see_payment_records(api, active, other, owner):
    login(api, other)
    c = contribute(api, active).json()
    login(api, owner)
    assert confirm(api, c).status_code == 404
    assert api.post(f"{BASE}/contributions/{c['public_id']}/cancel/").status_code == 404
    assert api.patch(f"{BASE}/contributions/{c['public_id']}/", {"amount": "9"}, format="json").status_code in (404, 405)
    assert api.get(f"{BASE}/contributions/{c['public_id']}/receipt/").status_code == 404


def test_invalid_outcome(api, active, other):
    login(api, other)
    c = contribute(api, active).json()
    assert confirm(api, c, "refund").status_code == 400


def test_contributor_identity_never_public(api, active, other):
    login(api, other)
    c = contribute(api, active).json()
    confirm(api, c)
    api.logout()
    body = str(api.get(f"{BASE}/campaigns/{active.public_id}/").json())
    assert other.email not in body and "contributor" not in body


def test_audit_events(api, active, other):
    login(api, other)
    c = contribute(api, active).json()
    confirm(api, c)
    log = AuditLog.objects.filter(action__startswith="contribution.")
    assert {e.action for e in log} == {"contribution.created", "contribution.succeeded"}
    assert all(e.metadata["simulation"] is True for e in log)
    assert not any("sbx_" in str(e.metadata) for e in log)  # no provider references in logs


def test_real_payments_impossible(settings):
    assert isinstance(get_provider("sandbox"), SandboxProvider)
    with pytest.raises(RuntimeError):
        get_provider("stripe")
    settings.REAL_PAYMENTS_ENABLED = True
    with pytest.raises(RuntimeError):
        get_provider("sandbox")


def test_db_constraints_enforce_simulation_and_positive(active, other):
    from django.db import IntegrityError, transaction
    with pytest.raises(IntegrityError), transaction.atomic():
        Contribution.objects.create(campaign=active, contributor=other, amount=Decimal("0"),
                                    provider_reference="x1", idempotency_key="k0000000")
    with pytest.raises(IntegrityError), transaction.atomic():
        Contribution.objects.create(campaign=active, contributor=other, amount=Decimal("100"),
                                    provider_reference="x2", idempotency_key="k0000001", is_simulation=False)


def test_race_on_unique_key_returns_existing(active, other, monkeypatch):
    """Simulate losing the race: the pre-check sees nothing, the insert hits the unique constraint."""
    first, _ = services.initiate(active, other, "1000", "key-race0001")
    real_filter = Contribution.objects.filter
    calls = {"n": 0}

    class Empty:
        def first(self):
            return None

    def fake_filter(*a, **kw):
        if kw.get("idempotency_key") and calls["n"] == 0:
            calls["n"] += 1
            return Empty()
        return real_filter(*a, **kw)

    monkeypatch.setattr(Contribution.objects, "filter", fake_filter)
    again, created = services.initiate(active, other, "1000", "key-race0001")
    assert not created and again.pk == first.pk


@pytest.mark.django_db(transaction=True)
@pytest.mark.skipif(connection.vendor == "sqlite", reason="needs a real multi-connection database (PostgreSQL)")
def test_concurrent_requests_create_one_contribution(owner, other, make_campaign):
    campaign = make_campaign(owner, status=Status.ACTIVE)
    results, errors = [], []

    def worker():
        try:
            c, created = services.initiate(campaign, other, "1000", "key-concurrent")
            results.append((c.pk, created))
        except Exception as e:  # pragma: no cover
            errors.append(e)
        finally:
            connection.close()

    ts = [threading.Thread(target=worker) for _ in range(8)]
    [t.start() for t in ts]
    [t.join() for t in ts]
    assert not errors
    assert Contribution.objects.count() == 1
    assert len({pk for pk, _ in results}) == 1 and sum(1 for _, c in results if c) == 1


@pytest.mark.django_db(transaction=True)
@pytest.mark.skipif(connection.vendor == "sqlite", reason="needs a real multi-connection database (PostgreSQL)")
def test_concurrent_confirmations_count_once(owner, other, make_campaign):
    campaign = make_campaign(owner, status=Status.ACTIVE)
    c, _ = services.initiate(campaign, other, "1000", "key-concconf1")
    out = []

    def worker():
        try:
            out.append(services.confirm(c, other, "success").status)
        finally:
            connection.close()

    ts = [threading.Thread(target=worker) for _ in range(8)]
    [t.start() for t in ts]
    [t.join() for t in ts]
    assert out == ["succeeded"] * 8
    assert AuditLog.objects.filter(action="contribution.succeeded").count() == 1
    assert services.campaign_totals(campaign)["count"] == 1
