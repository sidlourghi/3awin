import pytest
from rest_framework.test import APIClient

from apps.accounts.models import Role, User
from apps.campaigns.models import Campaign, Category


@pytest.fixture
def api(db):
    return APIClient()


def make_user(email, role=Role.USER):
    return User.objects.create_user(email=email, password="Str0ng-pass-phrase!", role=role)


@pytest.fixture
def owner(db):
    return make_user("owner@example.test")


@pytest.fixture
def other(db):
    return make_user("other@example.test")


@pytest.fixture
def moderator(db):
    return make_user("mod@example.test", Role.MODERATOR)


@pytest.fixture
def make_campaign(db):
    def _make(owner, category="healthcare", **kw):
        data = dict(title="Test campaign", summary="s", description="d", wilaya_code=16, goal_amount=50000)
        data.update(kw)
        return Campaign.objects.create(owner=owner, category=Category.objects.get(slug=category), **data)
    return _make


def login(client, user):
    client.force_login(user)
    return client


@pytest.fixture(autouse=True)
def _clear_throttle_cache():
    from django.core.cache import cache
    cache.clear()
    yield
