"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { PropsWithChildren } from "react";

const base = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

export function Reveal({ children, delay = 0 }: PropsWithChildren<{ delay?: number }>) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.3 }}
      variants={shouldReduceMotion ? { hidden: { opacity: 0 }, show: { opacity: 1 } } : base}
      transition={{ duration: shouldReduceMotion ? 0.2 : 0.6, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
