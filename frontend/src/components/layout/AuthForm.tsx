"use client";
import { Card } from "@/components/ui";
export function AuthShell({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="mx-auto max-w-md"><h1 className="mb-4 text-3xl font-extrabold">{title}</h1><Card>{children}</Card></div>;
}
