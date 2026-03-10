import type { HTMLAttributes } from "react";

export type ClayProgressBarProps = HTMLAttributes<HTMLDivElement> & {
  value: number;
  max?: number;
};

export default function ClayProgressBar({ value, max = 100, className, ...props }: ClayProgressBarProps) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div
      className={[
        "w-full rounded-full border border-clay-300/20 bg-clay-900/50 p-1 shadow-[var(--clay-inset)]",
        className
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      <div
        className="rounded-full bg-gradient-to-r from-clay-500 via-clay-400 to-clay-300 px-2 py-2 shadow-[0_10px_20px_-12px_rgba(255,107,57,0.7)]"
        style={{ width: `${percentage}%` }}
        aria-valuenow={Math.round(percentage)}
        aria-valuemin={0}
        aria-valuemax={100}
        role="progressbar"
      />
    </div>
  );
}
