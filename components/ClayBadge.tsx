"use client";

import type { PropsWithChildren } from "react";
import { motion, useReducedMotion } from "framer-motion";

const variants = {
  info: "bg-clay-800 text-clay-200",
  success: "bg-clay-500 text-clay-900",
  warning: "bg-clay-700 text-clay-200"
};

export type ClayBadgeProps = PropsWithChildren<{
  variant?: keyof typeof variants;
  className?: string;
}>;

export default function ClayBadge({ variant = "info", className, children }: ClayBadgeProps) {
  const shouldReduceMotion = useReducedMotion();
  const classes = [
    "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
    "shadow-[var(--clay-elevation-1)]",
    variants[variant],
    className
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <motion.span
      className={classes}
      whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
      transition={{ type: "spring", stiffness: 200, damping: 16 }}
    >
      {children}
    </motion.span>
  );
}
