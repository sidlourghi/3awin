"""Test settings: same as production settings but with HTTP allowed, fast hashing off for Argon2 check."""
import os

os.environ.setdefault("DJANGO_DEBUG", "True")
os.environ.setdefault("DJANGO_SECRET_KEY", "test-only-key")
os.environ.pop("DATABASE_URL", None) if os.environ.get("TEST_USE_ENV_DB") != "1" else None

from .settings import *  # noqa: E402,F401,F403

SECURE_SSL_REDIRECT = False
SESSION_COOKIE_SECURE = False
CSRF_COOKIE_SECURE = False
