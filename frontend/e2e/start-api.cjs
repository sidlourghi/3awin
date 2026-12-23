// Prepares a throwaway SQLite database + mail dir, creates the E2E moderator, then runs Django on :8100.
const { execFileSync, spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..", "..");
const tmp = path.join(__dirname, ".tmp");
fs.rmSync(tmp, { recursive: true, force: true });
fs.mkdirSync(path.join(tmp, "mail"), { recursive: true });
const env = {
  ...process.env,
  DJANGO_DEBUG: "True",
  DJANGO_SECRET_KEY: "e2e-only-key",
  SQLITE_PATH: path.join(tmp, "e2e.sqlite3"),
  EMAIL_BACKEND: "django.core.mail.backends.filebased.EmailBackend",
  EMAIL_FILE_PATH: path.join(tmp, "mail"),
  E2E_RELAX_THROTTLE: "True",
  CSRF_TRUSTED_ORIGINS: "http://localhost:3100",
  CORS_ALLOWED_ORIGINS: "http://localhost:3100",
  FRONTEND_URL: "http://localhost:3100",
  PRIVATE_MEDIA_ROOT: path.join(tmp, "private"),
};
const py = path.join(root, "backend", ".venv", "Scripts", "python.exe");
const opts = { cwd: path.join(root, "backend"), env, stdio: "inherit" };
execFileSync(py, ["manage.py", "migrate", "--noinput"], opts);
execFileSync(py, ["manage.py", "shell", "-c",
  "from apps.accounts.models import User, Role\n" +
  "User.objects.create_user('mod@e2e.test', 'E2e-Mod-Passw0rd!', role=Role.MODERATOR, email_verified=True)\n"], opts);
spawn(py, ["manage.py", "runserver", "127.0.0.1:8100", "--noreload"], opts);
