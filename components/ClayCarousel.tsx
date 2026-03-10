"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useMemo, useRef } from "react";

export type ClayCarouselItem = {
  id: string;
  content: ReactNode;
};

export default function ClayCarousel({ items }: { items: ClayCarouselItem[] }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const width = useMemo(() => (items.length + 1) * 320, [items.length]);

  return (
    <div ref={containerRef} className="relative overflow-hidden">
      <motion.div
        className="flex gap-6"
        drag="x"
        dragConstraints={{ left: -Math.max(0, width - 900), right: 0 }}
        dragElastic={0.08}
        dragMomentum={false}
        data-cursor="drag"
      >
        {items.map((item) => (
          <motion.div
            key={item.id}
            className="min-w-[280px] sm:min-w-[320px]"
            whileHover={{ y: -6 }}
            transition={{ type: "spring", stiffness: 180, damping: 18 }}
            data-cursor="hover"
          >
            {item.content}
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
