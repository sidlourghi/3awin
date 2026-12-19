"use client";
import { useId, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { Link } from "@/i18n/navigation";
import { ApiError } from "@/lib/api";

const btnBase = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50";
const variants = {
  primary: "bg-primary text-white hover:bg-[#0c2b26]",
  accent: "bg-accent text-ink hover:brightness-95",
  secondary: "border border-primary/30 bg-card text-primary hover:bg-primary-soft",
  danger: "bg-alert text-white hover:brightness-90",
  ghost: "text-primary hover:bg-primary-soft",
} as const;
type Variant = keyof typeof variants;

export function Button({ variant = "primary", className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button className={`${btnBase} ${variants[variant]} ${className}`} {...p} />;
}
export function LinkButton({ href, variant = "primary", className = "", children }: { href: string; variant?: Variant; className?: string; children: ReactNode }) {
  return <Link href={href} className={`${btnBase} ${variants[variant]} ${className}`}>{children}</Link>;
}

const inputCls = "mt-1 block w-full min-h-11 rounded-lg border border-[#8d9894] bg-card px-3 py-2 text-ink placeholder:text-[#6b7573] aria-[invalid=true]:border-alert";
export function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: (p: { id: string; "aria-describedby"?: string; "aria-invalid"?: boolean }) => ReactNode }) {
  const id = useId();
  const descId = `${id}-d`;
  return (
    <div className="mb-4">
      <label htmlFor={id} className="block text-sm font-semibold">{label}</label>
      {children({ id, "aria-describedby": error || hint ? descId : undefined, "aria-invalid": error ? true : undefined })}
      {(error || hint) && <p id={descId} className={`mt-1 text-sm ${error ? "text-alert" : "text-muted"}`}>{error ?? hint}</p>}
    </div>
  );
}
export function TextInput({ label, error, hint, ...p }: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string }) {
  return <Field label={label} error={error} hint={hint}>{(a) => <input className={inputCls} {...a} {...p} />}</Field>;
}
export function TextArea({ label, error, hint, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; error?: string; hint?: string }) {
  return <Field label={label} error={error} hint={hint}>{(a) => <textarea rows={6} className={inputCls} {...a} {...p} />}</Field>;
}
export function Select({ label, error, hint, children, ...p }: SelectHTMLAttributes<HTMLSelectElement> & { label: string; error?: string; hint?: string }) {
  return <Field label={label} error={error} hint={hint}>{(a) => <select className={inputCls} {...a} {...p}>{children}</select>}</Field>;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-line bg-card p-5 shadow-[0_1px_2px_rgba(18,60,53,.05)] ${className}`}>{children}</div>;
}

const tones = { neutral: "bg-line/60 text-ink", ok: "bg-ok-soft text-ok", warn: "bg-[#fbf0d9] text-[#6b4a05]", bad: "bg-alert-soft text-alert", info: "bg-primary-soft text-primary" };
export function Badge({ tone = "neutral", children }: { tone?: keyof typeof tones; children: ReactNode }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}
export function statusTone(s: string): keyof typeof tones {
  if (["active", "approved", "succeeded", "completed"].includes(s)) return "ok";
  if (["rejected", "failed", "suspended", "cancelled"].includes(s)) return "bad";
  if (["pending_review", "pending", "needs_changes"].includes(s)) return "warn";
  return "neutral";
}

export function Alert({ tone = "info", title, children, role }: { tone?: "info" | "error" | "success" | "warn"; title?: string; children?: ReactNode; role?: "alert" | "status" }) {
  const cls = { info: "bg-primary-soft text-primary", error: "bg-alert-soft text-alert", success: "bg-ok-soft text-ok", warn: "bg-[#fbf0d9] text-[#5c3f04]" }[tone];
  return <div role={role ?? (tone === "error" ? "alert" : "status")} className={`mb-4 rounded-xl px-4 py-3 text-sm ${cls}`}>{title && <p className="font-semibold">{title}</p>}{children}</div>;
}
export function ErrorAlert({ error }: { error: unknown }) {
  if (!error) return null;
  const lines = error instanceof ApiError ? error.messages() : ["Something went wrong. Please try again."];
  return <Alert tone="error">{lines.map((l, i) => <p key={i}>{l}</p>)}</Alert>;
}

export function Skeleton({ className = "h-5 w-full" }: { className?: string }) {
  return <div aria-hidden className={`skeleton ${className}`} />;
}
export function CardSkeleton() {
  return <Card><Skeleton className="h-36 w-full" /><div className="mt-4 space-y-2"><Skeleton className="h-5 w-3/4" /><Skeleton className="h-4 w-full" /><Skeleton className="h-2 w-full" /></div></Card>;
}
export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-line bg-card/60 p-10 text-center"><p className="text-lg font-semibold">{title}</p><div className="mt-2 text-muted">{children}</div></div>;
}
export function ProgressBar({ pct, label }: { pct: number; label: string }) {
  return <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={label} className="h-2.5 w-full overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} /></div>;
}
export function SimulationBadge({ label }: { label: string }) {
  return <span className="inline-flex items-center gap-1 rounded-full border border-accent bg-[#fbf0d9] px-2.5 py-0.5 text-xs font-bold text-[#5c3f04]">{label}</span>;
}
