// Thin client for the Django API. Same-origin (/api/v1 is proxied by Next), cookie session + CSRF.
export class ApiError extends Error {
  constructor(public status: number, public data: unknown) {
    super(`API ${status}`);
  }
  /** Flatten DRF error bodies into readable lines. */
  messages(): string[] {
    const d = this.data as unknown;
    if (typeof d === "string") return [d];
    if (Array.isArray(d)) return d.map(String);
    if (d && typeof d === "object") {
      return Object.entries(d as Record<string, unknown>).flatMap(([k, v]) => {
        const items = Array.isArray(v) ? v.map(String) : [String(v)];
        return k === "detail" || k === "non_field_errors" ? items : items.map((m) => `${k}: ${m}`);
      });
    }
    return [`Error ${this.status}`];
  }
}

function cookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  return document.cookie.split("; ").find((c) => c.startsWith(name + "="))?.split("=")[1];
}

async function ensureCsrf(): Promise<string> {
  let token = cookie("csrftoken");
  if (!token) {
    const r = await fetch("/api/v1/auth/csrf/", { credentials: "same-origin" });
    token = ((await r.json()) as { csrfToken: string }).csrfToken;
  }
  return token;
}

export async function api<T = unknown>(
  path: string,
  opts: { method?: string; body?: unknown; form?: FormData; headers?: Record<string, string> } = {},
): Promise<T> {
  const method = opts.method ?? (opts.body || opts.form ? "POST" : "GET");
  const headers: Record<string, string> = { ...(opts.headers ?? {}) };
  if (typeof document !== "undefined") headers["Accept-Language"] = document.documentElement.lang || "en";
  let body: BodyInit | undefined;
  if (opts.form) body = opts.form;
  else if (opts.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(opts.body);
  }
  if (method !== "GET") headers["X-CSRFToken"] = await ensureCsrf();
  const res = await fetch(`/api/v1/${path}`, { method, headers, body, credentials: "same-origin" });
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  const data = text ? JSON.parse(text) : undefined;
  if (!res.ok) throw new ApiError(res.status, data);
  return data as T;
}

export type Page<T> = { count: number; next: string | null; previous: string | null; results: T[] };
export type Me = { public_id: string; email: string; full_name: string; preferred_language: string; role: "user" | "moderator" | "admin"; email_verified: boolean };
export type Category = { slug: string; name_ar: string; name_fr: string; name_en: string; requires_no_equity_notice: boolean };
export type Campaign = {
  public_id: string; title: string; summary: string; description: string; category: string; wilaya_code: number;
  goal_amount: number; currency: string; status: string; no_equity_acknowledged?: boolean;
  raised_amount?: string; contribution_count?: number; raised_label?: string; verification_checks?: string[];
  reviews?: { decision: string; notes: string; created_at: string }[]; created_at?: string;
};
export type Contribution = {
  public_id: string; campaign: string; campaign_title: string; amount: string; currency: string; status: string;
  is_simulation: boolean; created_at: string; settled_at: string | null; simulation_notice: string;
  reference?: string; provider?: string; note?: string;
};
export type DocMeta = { public_id: string; doc_type: string; content_type: string; size: number; uploaded_at: string };

export const SIMULATION_LABEL = "Simulation — no real money";
