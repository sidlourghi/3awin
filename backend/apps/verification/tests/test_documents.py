import io

import pytest
from django.core.files.uploadedfile import SimpleUploadedFile

from apps.audit.models import AuditLog
from apps.campaigns.models import Status
from conftest import add_doc, login, make_user

PDF = b"%PDF-1.4\n" + b"x" * 100


def up(api, campaign, name="ev.pdf", content=PDF, doc_type="identity"):
    return api.post(f"/api/v1/me/campaigns/{campaign.public_id}/documents/",
                    {"doc_type": doc_type, "file": SimpleUploadedFile(name, content)}, format="multipart")


def test_upload_and_metadata_only(api, owner, make_campaign):
    c = make_campaign(owner)
    login(api, owner)
    r = up(api, c)
    assert r.status_code == 201
    body = r.json()
    assert set(body) == {"public_id", "doc_type", "content_type", "size", "uploaded_at"}
    assert "file" not in body and "url" not in body
    assert AuditLog.objects.filter(action="document.uploaded").exists()


def test_rejects_bad_files(api, owner, make_campaign):
    c = make_campaign(owner)
    login(api, owner)
    assert up(api, c, "x.exe", PDF).status_code == 400
    assert up(api, c, "x.pdf", b"<script>alert(1)</script>").status_code == 400  # content != extension
    assert up(api, c, "x.pdf", b"").status_code == 400
    assert up(api, c, "x.pdf", PDF + b"0" * (5 * 1024 * 1024)).status_code == 400
    assert up(api, c, "x.php.pdf", b"<?php ?>").status_code == 400
    assert c.documents.count() == 0


def test_stored_name_ignores_user_filename(api, owner, make_campaign):
    c = make_campaign(owner)
    login(api, owner)
    up(api, c, "../../evil name.pdf")
    d = c.documents.get()
    assert "evil" not in d.file.name and ".." not in d.file.name


def test_upload_locked_after_submission(api, owner, make_campaign):
    c = make_campaign(owner, status=Status.PENDING_REVIEW)
    login(api, owner)
    assert up(api, c).status_code == 400


def test_other_user_cannot_upload_list_or_download(api, owner, other, make_campaign):
    c = make_campaign(owner)
    d = add_doc(c)
    login(api, other)
    assert up(api, c).status_code == 404
    assert api.get(f"/api/v1/me/campaigns/{c.public_id}/documents/").status_code == 404
    assert api.get(f"/api/v1/documents/{d.public_id}/download/").status_code == 404


def test_anonymous_cannot_download(api, owner, make_campaign):
    d = add_doc(make_campaign(owner))
    assert api.get(f"/api/v1/documents/{d.public_id}/download/").status_code in (401, 403)


def test_owner_and_moderator_download_audited(api, owner, moderator, make_campaign):
    d = add_doc(make_campaign(owner))
    for u in (owner, moderator):
        login(api, u)
        r = api.get(f"/api/v1/documents/{d.public_id}/download/")
        assert r.status_code == 200
        assert b"".join(r.streaming_content).startswith(b"%PDF")
        assert r["Cache-Control"] == "private, no-store" and r["X-Content-Type-Options"] == "nosniff"
        assert "attachment" in r["Content-Disposition"]
    assert AuditLog.objects.filter(action="document.accessed").count() == 2


def test_documents_never_in_public_campaign(api, owner, make_campaign):
    c = make_campaign(owner, status=Status.ACTIVE)
    add_doc(c)
    body = api.get(f"/api/v1/campaigns/{c.public_id}/").json()
    assert "documents" not in body and "document" not in str(body).lower()


def test_submit_requires_document_and_verified_email(api, make_campaign, db):
    unverified = make_user("u@example.test")
    unverified.email_verified = False
    unverified.save()
    c = make_campaign(unverified)
    add_doc(c)
    login(api, unverified)
    assert api.post(f"/api/v1/me/campaigns/{c.public_id}/submit/").status_code == 400
    unverified.email_verified = True
    unverified.save()
    c2 = make_campaign(unverified)
    assert api.post(f"/api/v1/me/campaigns/{c2.public_id}/submit/").status_code == 400  # no evidence
