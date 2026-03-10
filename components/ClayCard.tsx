"use client";

import type { PropsWithChildren } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

export type ClayCardProps = PropsWithChildren<{
  title?: string;
  subtitle?: string;
  floating?: boolean;
  className?: string;
}>;

export default function ClayCard({ title, subtitle, floating, className, children }: ClayCardProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 120, damping: 18 });
  const springY = useSpring(y, { stiffness: 120, damping: 18 });
  const rotateX = useTransform(springY, [-0.5, 0.5], [6, -6]);
  const rotateY = useTransform(springX, [-0.5, 0.5], [-6, 6]);

  const classes = [
    "clay-text",
    floating ? "clay-float" : "clay-surface",
    "p-6",
    className
  ]
    .filter(Boolean)
    .join(" ");

  const handleMove = (event: React.MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    x.set(px);
    y.set(py);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.section
      className={classes}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 180, damping: 18 }}
      data-cursor="hover"
    >
      {(title || subtitle) && (
        <header className="mb-4">
          {title && <h3 className="font-display text-lg text-clay-200">{title}</h3>}
          {subtitle && <p className="text-sm text-clay-300/80">{subtitle}</p>}
        </header>
      )}
      {children}
    </motion.section>
  );
}
