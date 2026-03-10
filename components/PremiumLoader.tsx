"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

export type PremiumLoaderProps = {
  active?: boolean;
  autoHide?: boolean;
  label?: string;
  success?: boolean;
  successLabel?: string;
};

export default function PremiumLoader({
  active,
  autoHide,
  label,
  success,
  successLabel
}: PremiumLoaderProps) {
  const [visible, setVisible] = useState(autoHide ?? false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (!autoHide) return;
    setVisible(true);
    const timeout = setTimeout(() => setVisible(false), 1400);
    return () => clearTimeout(timeout);
  }, [autoHide]);

  useEffect(() => {
    if (!success) return;
    setShowSuccess(true);
    const timeout = setTimeout(() => setShowSuccess(false), 900);
    return () => clearTimeout(timeout);
  }, [success]);

  const isVisible = active ?? visible;
  const shouldShow = isVisible || showSuccess;

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-clay-900/95 backdrop-blur"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="relative flex flex-col items-center">
            {showSuccess ? (
              <motion.div
                className="relative flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-clay-500 via-clay-400 to-clay-300 shadow-[0_20px_50px_-18px_rgba(255,107,57,0.8)]"
                initial={{ scale: 0.9 }}
                animate={{ scale: [0.9, 1.05, 1] }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              >
                <motion.span
                  className="text-3xl font-display text-clay-900"
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4 }}
                >
                  ✓
                </motion.span>
                <motion.div
                  className="absolute inset-0 rounded-3xl"
                  animate={{
                    boxShadow: [
                      "0 0 0 0 rgba(255,150,114,0.4)",
                      "0 0 0 24px rgba(255,150,114,0)",
                      "0 0 0 0 rgba(255,150,114,0)"
                    ]
                  }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                />
              </motion.div>
            ) : (
              <div className="relative h-36 w-36">
                <motion.div
                  className="absolute left-2 top-6 h-16 w-16 rounded-full bg-clay-500/80 blur-[6px]"
                  animate={{
                    x: [0, 18, 0],
                    y: [0, -12, 0],
                    scale: [1, 1.2, 1]
                  }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.div
                  className="absolute right-2 top-2 h-20 w-20 rounded-full bg-clay-400/70 blur-[10px]"
                  animate={{
                    x: [0, -16, 0],
                    y: [0, 14, 0],
                    scale: [1, 0.9, 1]
                  }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.div
                  className="absolute bottom-2 left-6 h-20 w-20 rounded-full bg-clay-300/60 blur-[12px]"
                  animate={{
                    x: [0, 12, 0],
                    y: [0, -10, 0],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.div
                  className="absolute inset-0 flex items-center justify-center"
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                >
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-clay-500 via-clay-400 to-clay-300 shadow-[0_20px_50px_-18px_rgba(255,107,57,0.8)]">
                    <span className="font-display text-lg text-clay-900">Q</span>
                  </div>
                </motion.div>
              </div>
            )}
            <motion.div
              className="mt-4 text-sm text-clay-300/80"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              {showSuccess ? successLabel ?? "Completed" : label ?? "Warming up QuizLab"}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
