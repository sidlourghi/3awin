import pytest
from rest_framework.test import APIClient

from apps.accounts.models import Role, User
from apps.campaigns.models import Campaign, Category


@pytest.fixture
def api(db):
    return APIClient()


def make_user(email, role=Role.USER):
    return User.objects.create_user(email=email, password="Str0ng-pass-phrase!", role=role, email_verified=True)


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
        return Campaign.objects.create(owner=owner, category=Category.objects.get_or_create(slug=category, defaults=dict(name_ar=category, name_fr=category, name_en=category, requires_no_equity_notice=category == 'business'))[0], **data)
    return _make


@pytest.fixture(autouse=True)
def _private_media(settings, tmp_path):
    settings.PRIVATE_MEDIA_ROOT = str(tmp_path / "private")
    settings.EMAIL_BACKEND = "django.core.mail.backends.locmem.EmailBackend"


def add_doc(campaign, doc_type="identity"):
    from django.core.files.base import ContentFile
    from apps.verification.models import CampaignDocument
    d = CampaignDocument(campaign=campaign, doc_type=doc_type, extension=".pdf", content_type="application/pdf",
                         size=8, sha256="0" * 64)
    d.file.save("x", ContentFile(b"%PDF-1.4 x"), save=False)
    d.save()
    return d


def login(client, user):
    client.force_login(user)
    return client


@pytest.fixture(autouse=True)
def _clear_throttle_cache():
    from django.core.cache import cache
    cache.clear()
    yield
