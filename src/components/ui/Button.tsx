import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary";
};

const base =
  "inline-flex min-h-11 items-center justify-center rounded-md px-4 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-in disabled:opacity-50";

const variants = {
  primary: "bg-in text-white hover:opacity-90",
  secondary: "border border-ink/20 bg-card text-ink hover:bg-ink/5",
};

export function Button({ variant = "primary", className = "", ...props }: Props) {
  return (
    <button
      className={`${base} ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
