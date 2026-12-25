"use client";

import { useReducedMotion } from "motion/react";
import { useTheme } from "next-themes";
import { useEffect, useRef } from "react";

import { runRibbons } from "./run-ribbons";

/**
 * Ribbons made of our logo's quarters, behind whatever is
 * in the same parent. They turn under the pointer.
 */
export function RibbonField() {
  const canvasReference = useRef<HTMLCanvasElement>(null);
  const isStill = useReducedMotion();
  const { resolvedTheme } = useTheme();
  useEffect(() => {
    const canvas = canvasReference.current;
    const scene = canvas?.parentElement;
    const drawing = canvas?.getContext("2d");
    if (!canvas || !scene || !drawing) return;
    const styles = getComputedStyle(canvas);
    return runRibbons(canvas, drawing, {
      scene,
      colours: {
        rest: styles.getPropertyValue("--ribbon"),
        touched: styles.getPropertyValue("--violet-two"),
        traveller: styles.getPropertyValue("--accent"),
      },
      isStill: isStill === true,
    });
  }, [isStill, resolvedTheme]);
  return (
    <canvas
      ref={canvasReference}
      aria-hidden
      className="absolute inset-0 size-full"
    />
  );
}
