"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

const variants = {
  default: { scale: 1, backgroundColor: "rgba(255, 107, 57, 0.35)" },
  hover: { scale: 1.4, backgroundColor: "rgba(255, 150, 114, 0.6)" },
  drag: { scale: 1.8, backgroundColor: "rgba(255, 193, 171, 0.7)" }
};

export default function InteractiveCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const [variant, setVariant] = useState<keyof typeof variants>("default");
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const springX = useSpring(x, { stiffness: 300, damping: 30, mass: 0.2 });
  const springY = useSpring(y, { stiffness: 300, damping: 30, mass: 0.2 });

  useEffect(() => {
    const move = (event: MouseEvent) => {
      x.set(event.clientX - 12);
      y.set(event.clientY - 12);
    };

    const updateVariant = (event: Event) => {
      const target = event.target as HTMLElement | null;
      const element = target?.closest?.("[data-cursor]") as HTMLElement | null;
      if (element) {
        const type = (element.dataset.cursor as keyof typeof variants) ?? "hover";
        setVariant(type);
      } else {
        setVariant("default");
      }
    };

    window.addEventListener("mousemove", move);
    window.addEventListener("mouseover", updateVariant);
    window.addEventListener("mouseout", updateVariant);

    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseover", updateVariant);
      window.removeEventListener("mouseout", updateVariant);
    };
  }, [x, y]);

  return (
    <motion.div
      ref={cursorRef}
      className="pointer-events-none fixed left-0 top-0 z-[9999] h-6 w-6 rounded-full mix-blend-screen"
      style={{ translateX: springX, translateY: springY }}
      animate={variant}
      variants={variants}
      transition={{ type: "spring", stiffness: 200, damping: 20 }}
    />
  );
}
