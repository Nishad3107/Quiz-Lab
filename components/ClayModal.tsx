"use client";

import type { PropsWithChildren } from "react";

export type ClayModalProps = PropsWithChildren<{
  open: boolean;
  title?: string;
  description?: string;
  onClose: () => void;
}>;

export default function ClayModal({ open, title, description, onClose, children }: ClayModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur"
        aria-hidden
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-lg clay-float p-6"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full bg-clay-800 px-3 py-2 text-xs text-clay-200 shadow-[var(--clay-elevation-1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-clay-400 focus-visible:outline-offset-2"
          aria-label="Close"
        >
          Close
        </button>
        {(title || description) && (
          <header className="mb-4">
            {title && <h2 className="font-display text-xl text-clay-200">{title}</h2>}
            {description && <p className="text-sm text-clay-300/80">{description}</p>}
          </header>
        )}
        {children}
      </div>
    </div>
  );
}
