import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]


def run(env_extra, code="import config.settings as s; print('OK', s.DEBUG)"):
    env = {k: v for k, v in os.environ.items() if k not in ("DJANGO_DEBUG", "DATABASE_URL", "DJANGO_ALLOWED_HOSTS", "REAL_PAYMENTS_ENABLED")}
    env.update({"DJANGO_SETTINGS_MODULE": "config.settings", "DJANGO_SECRET_KEY": "x" * 60, **env_extra})
    return subprocess.run([sys.executable, "-c", code], cwd=ROOT, env=env, capture_output=True, text=True)


def test_production_requires_database_and_hosts():
    assert "DATABASE_URL" in run({"DJANGO_DEBUG": "False"}).stderr
    r = run({"DJANGO_DEBUG": "False", "DATABASE_URL": "postgresql://u:p@db/x"})
    assert "DJANGO_ALLOWED_HOSTS" in r.stderr


def test_production_ok_with_real_config():
    r = run({"DJANGO_DEBUG": "False", "DATABASE_URL": "postgresql://u:p@db/x", "DJANGO_ALLOWED_HOSTS": "3awin.example"},
            "import config.settings as s; print(s.SECURE_SSL_REDIRECT, s.SESSION_COOKIE_SECURE, s.CSRF_COOKIE_SECURE, s.SECURE_HSTS_SECONDS, s.REAL_PAYMENTS_ENABLED)")
    assert r.stdout.split() == ["True", "True", "True", "31536000", "False"], r.stderr


def test_production_refuses_real_payments():
    r = run({"DJANGO_DEBUG": "False", "DATABASE_URL": "postgresql://u:p@db/x", "DJANGO_ALLOWED_HOSTS": "3awin.example",
             "REAL_PAYMENTS_ENABLED": "True"})
    assert "REAL_PAYMENTS_ENABLED" in r.stderr and r.returncode != 0


def test_missing_secret_key_fails():
    env = {k: v for k, v in os.environ.items() if k != "DJANGO_SECRET_KEY"}
    env.update({"DJANGO_SETTINGS_MODULE": "config.settings", "DJANGO_DEBUG": "False"})
    r = subprocess.run([sys.executable, "-c", "import config.settings"], cwd=ROOT, env=env, capture_output=True, text=True)
    assert r.returncode != 0
