"use client";

import Lenis from "lenis";
import {
  MotionConfig,
  useReducedMotion,
} from "motion/react";
import { type ReactNode, useEffect } from "react";

import {
  gsap,
  ScrollTrigger,
} from "@/components/motion/gsap";

/**
 * Scrolling glides, and every scene follows it. Everything
 * stands still for people who prefer that.
 */
export function SiteMotion({
  children,
}: {
  children: ReactNode;
}) {
  const isStill = useReducedMotion();
  useEffect(() => {
    if (isStill) return;
    const lenis = new Lenis({ anchors: true });
    const glide = (seconds: number) =>
      lenis.raf(seconds * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(glide);
    // Otherwise both would catch up after a slow frame.
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(glide);
      lenis.destroy();
    };
  }, [isStill]);
  return (
    <MotionConfig reducedMotion="user">
      {children}
    </MotionConfig>
  );
}
