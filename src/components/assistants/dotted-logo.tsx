"use client";

import { useTheme } from "next-themes";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";
import {
  ASSISTANT_LOGO_PATHS,
  ASSISTANT_LOGO_SIZE,
} from "@/configuration/assistant-logos";
import type { AssistantKey } from "@/configuration/assistants";

import { createDots, type Dots } from "./create-dots";

/** How many dots fit next to each other. */
const DOTS_ACROSS = 64;
/** Leaves room for dots that are pushed away. */
const LOGO_SHARE = 0.84;

/**
 * An assistant's logo made of dots. They fly together when
 * the logo comes into view, and make way for the pointer.
 */
export function DottedLogo({
  assistantKey,
  colour,
  className,
}: {
  assistantKey: AssistantKey;
  /** A colour of CSS, such as var(--ink). */
  colour: string;
  /** Has to set a size. The logo is as wide as it is high. */
  className?: string;
}) {
  const canvasReference = useRef<HTMLCanvasElement>(null);
  const isStill = useReducedMotion();
  const { resolvedTheme } = useTheme();
  useEffect(() => {
    const canvas = canvasReference.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    return runDots(canvas, context, {
      dots: createDots({
        path: ASSISTANT_LOGO_PATHS[assistantKey],
        pathSize: ASSISTANT_LOGO_SIZE,
        dotsAcross: DOTS_ACROSS,
        share: LOGO_SHARE,
      }),
      isStill: isStill === true,
    });
  }, [assistantKey, isStill, resolvedTheme, colour]);
  return (
    <canvas
      ref={canvasReference}
      aria-hidden
      style={{ color: colour }}
      className={combineClassNames(
        "block aspect-square",
        className,
      )}
    />
  );
}

function runDots(
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
  { dots, isStill }: { dots: Dots; isStill: boolean },
): () => void {
  let frame = 0;
  let isInView = false;

  function draw(): void {
    frame = 0;
    const isMoving = dots.move();
    const { width } = canvas;
    const dotSize = (width / DOTS_ACROSS) * 0.68;
    context.clearRect(0, 0, width, width);
    context.fillStyle = getComputedStyle(canvas).color;
    context.beginPath();
    dots.show((left, top) => {
      context.rect(
        left * width - dotSize / 2,
        top * width - dotSize / 2,
        dotSize,
        dotSize,
      );
    });
    context.fill();
    if (isMoving && isInView) wake();
  }

  function wake(): void {
    if (frame === 0) frame = requestAnimationFrame(draw);
  }

  function follow(event: PointerEvent): void {
    const box = canvas.getBoundingClientRect();
    dots.pushFrom(
      (event.clientX - box.left) / box.width,
      (event.clientY - box.top) / box.height,
    );
    wake();
  }

  function letGo(): void {
    dots.letGo();
    wake();
  }

  const sizes = new ResizeObserver(() => {
    canvas.width =
      canvas.clientWidth * Math.min(devicePixelRatio, 2);
    canvas.height = canvas.width;
    draw();
  });
  const views = new IntersectionObserver(([entry]) => {
    isInView = entry?.isIntersecting === true;
    if (isInView) wake();
  });
  if (!isStill) {
    dots.scatter();
    canvas.addEventListener("pointermove", follow);
    canvas.addEventListener("pointerleave", letGo);
  }
  sizes.observe(canvas);
  views.observe(canvas);
  return () => {
    cancelAnimationFrame(frame);
    sizes.disconnect();
    views.disconnect();
    canvas.removeEventListener("pointermove", follow);
    canvas.removeEventListener("pointerleave", letGo);
  };
}
