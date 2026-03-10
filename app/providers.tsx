"use client";

import type { PropsWithChildren } from "react";
import { LazyMotion, domAnimation } from "framer-motion";

export default function Providers({ children }: PropsWithChildren) {
  return <LazyMotion features={domAnimation}>{children}</LazyMotion>;
}
