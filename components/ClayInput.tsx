"use client";

import type { InputHTMLAttributes } from "react";

export type ClayInputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  helperText?: string;
  errorText?: string;
};

export default function ClayInput({ label, helperText, errorText, className, ...props }: ClayInputProps) {
  const inputClasses = [
    "w-full rounded-2xl border border-clay-300/20 bg-clay-900/40 px-4 py-3 text-sm text-clay-200",
    "shadow-[var(--clay-inset)]",
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-clay-400 focus-visible:outline-offset-2",
    "placeholder:text-clay-300/60",
    className
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <label className="block">
      {label && <span className="text-xs uppercase tracking-[0.2em] text-clay-300/70">{label}</span>}
      <input className={`mt-2 ${inputClasses}`} {...props} />
      {helperText && !errorText && (
        <p className="mt-2 text-xs text-clay-300/70">{helperText}</p>
      )}
      {errorText && <p className="mt-2 text-xs text-clay-400">{errorText}</p>}
    </label>
  );
}
