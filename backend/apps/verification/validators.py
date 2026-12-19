import hashlib

from django.conf import settings
from django.core.exceptions import ValidationError

# extension -> (content type, magic-byte check)
ALLOWED = {
    ".pdf": ("application/pdf", lambda h: h.startswith(b"%PDF-")),
    ".jpg": ("image/jpeg", lambda h: h.startswith(b"\xff\xd8\xff")),
    ".jpeg": ("image/jpeg", lambda h: h.startswith(b"\xff\xd8\xff")),
    ".png": ("image/png", lambda h: h.startswith(b"\x89PNG\r\n\x1a\n")),
}


def inspect_upload(f):
    """Return (extension, content_type, size, sha256). Trusts neither filename nor client MIME type."""
    name = (f.name or "").lower()
    ext = "." + name.rsplit(".", 1)[-1] if "." in name else ""
    if ext not in ALLOWED:
        raise ValidationError("Allowed file types: PDF, JPG, PNG.")
    if f.size > settings.MAX_UPLOAD_BYTES:
        raise ValidationError("File too large (max 5 MB).")
    if f.size == 0:
        raise ValidationError("Empty file.")
    f.seek(0)
    head = f.read(16)
    ctype, check = ALLOWED[ext]
    if not check(head):
        raise ValidationError("File content does not match its extension.")
    f.seek(0)
    digest = hashlib.sha256()
    for chunk in f.chunks():
        digest.update(chunk)
    f.seek(0)
    return ".jpg" if ext == ".jpeg" else ext, ctype, f.size, digest.hexdigest()
