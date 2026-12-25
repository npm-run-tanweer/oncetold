"use client";

import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import type { PointerEvent } from "react";

const SPOT_SPRING = {
  stiffness: 150,
  damping: 22,
  mass: 0.6,
};

const FADE_SPRING = {
  stiffness: 200,
  damping: 26,
};

/**
 * Giant cropped serif wordmark anchored at the bottom edge
 * of the footer with a spring-tracked ember hover reveal.
 */
export function FooterWordmark({ text }: { text: string }) {
  const isStill = useReducedMotion();
  const rawX = useMotionValue(50);
  const rawY = useMotionValue(50);
  const rawActive = useMotionValue(0);

  const springX = useSpring(rawX, SPOT_SPRING);
  const springY = useSpring(rawY, SPOT_SPRING);
  const glowOpacity = useSpring(rawActive, FADE_SPRING);

  const glowMask = useMotionTemplate`radial-gradient(360px circle at ${springX}% ${springY}%, #000 0%, transparent 72%)`;

  function trackPointer(
    event: PointerEvent<HTMLDivElement>,
  ): void {
    if (isStill) return;
    const box = event.currentTarget.getBoundingClientRect();
    rawX.set(
      ((event.clientX - box.left) / box.width) * 100,
    );
    rawY.set(
      ((event.clientY - box.top) / box.height) * 100,
    );
    rawActive.set(1);
  }

  return (
    <div
      aria-hidden
      onPointerMove={trackPointer}
      onPointerLeave={() => rawActive.set(0)}
      className="relative mt-10 w-full overflow-hidden"
    >
      <div className="relative -mb-[0.2em] cursor-default text-center font-serif text-[31vw] leading-[0.8] tracking-[-0.04em] whitespace-nowrap select-none">
        <span className="block text-foreground/[0.06] transition-colors duration-300">
          {text}
        </span>

        {isStill ? null : (
          <motion.span
            style={{
              opacity: glowOpacity,
              WebkitMaskImage: glowMask,
              maskImage: glowMask,
            }}
            className="pointer-events-none absolute inset-0 block text-accent"
          >
            {text}
          </motion.span>
        )}
      </div>
    </div>
  );
}
