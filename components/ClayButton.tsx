"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import InlineLoader from "@/components/InlineLoader";

const variants = {
  primary: "bg-clay-500 text-clay-900 hover:bg-clay-400",
  secondary: "bg-clay-800 text-clay-200 hover:bg-clay-700",
  ghost: "bg-transparent text-clay-200 hover:bg-clay-800/60"
};

const sizes = {
  sm: "px-4 py-2 text-xs",
  md: "px-5 py-3 text-sm",
  lg: "px-6 py-4 text-base"
};

export type ClayButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  icon?: ReactNode;
  loading?: boolean;
};

export default function ClayButton({
  variant = "primary",
  size = "md",
  icon,
  className,
  loading,
  children,
  ...props
}: ClayButtonProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 300, damping: 20 });
  const springY = useSpring(y, { stiffness: 300, damping: 20 });

  const classes = [
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition",
    "shadow-[var(--clay-elevation-1)]",
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-clay-400 focus-visible:outline-offset-2",
    "disabled:opacity-60 disabled:cursor-not-allowed",
    "clay-outline",
    variants[variant],
    sizes[size],
    className
  ]
    .filter(Boolean)
    .join(" ");

  const handleMove = (event: React.MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    x.set(px * 10);
    y.set(py * 10);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      className={classes}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x: springX, y: springY }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 240, damping: 18 }}
      data-cursor="hover"
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? <InlineLoader /> : icon}
      {children}
    </motion.button>
  );
}
