import { useId } from "react";

type Props = {
  label: string;
  tooltip: string;
  tone?: "verified" | "neutral" | "alert";
};

const tones = {
  verified: "border-out/30 bg-out/10 text-out",
  neutral: "border-ink/20 bg-ink/5 text-ink",
  alert: "border-alert/30 bg-alert/10 text-alert",
};

// Tooltip shown on hover AND focus; the label text itself is always visible (04-design-system.md).
export function Badge({ label, tooltip, tone = "verified" }: Props) {
  const tooltipId = useId();

  return (
    <span
      tabIndex={0}
      aria-describedby={tooltipId}
      className={`group relative inline-flex items-center gap-1 rounded-full border px-2 py-1 text-xs font-medium focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-in ${tones[tone]}`}
    >
      {label}
      <span
        id={tooltipId}
        role="tooltip"
        className="pointer-events-none absolute bottom-full start-0 z-10 mb-1 w-max max-w-64 rounded-md bg-ink px-2 py-1 text-xs text-bg opacity-0 transition-opacity group-hover:opacity-100 group-focus:opacity-100"
      >
        {tooltip}
      </span>
    </span>
  );
}
