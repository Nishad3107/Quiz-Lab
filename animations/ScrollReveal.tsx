"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { PropsWithChildren } from "react";
import { fadeUp } from "./motion";

export default function ScrollReveal({
  children,
  delay = 0,
  y = 24,
  className
}: PropsWithChildren<{ delay?: number; y?: number; className?: string }>) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.25 }}
      variants={{
        hidden: { opacity: 0, y: shouldReduceMotion ? 0 : y },
        show: { opacity: 1, y: 0 }
      }}
      transition={{ duration: shouldReduceMotion ? 0.2 : 0.7, delay, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
