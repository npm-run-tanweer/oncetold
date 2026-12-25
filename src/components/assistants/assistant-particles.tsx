"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";

const PARTICLE_COLORS = [
  "#d67e55",
  "#47b390",
  "#6b8be6",
  "#b8963a",
  "#f16322",
] as const;

interface Particle {
  baseAngle: number;
  baseRadius: number;
  speed: number;
  size: number;
  phase: number;
  color: string;
}

/**
 * Ambient orbital particle constellation representing
 * Claude, ChatGPT, Gemini, Grok, and Oncetold syncing.
 */
export function AssistantParticles({
  className,
}: {
  className?: string;
}) {
  const canvasReference = useRef<HTMLCanvasElement>(null);
  const pointerReference = useRef<{
    x: number;
    y: number;
    active: boolean;
  }>({ x: 0, y: 0, active: false });
  const isStill = useReducedMotion();

  useEffect(() => {
    const canvas = canvasReference.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const width = 160;
    const height = 160;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.scale(ratio, ratio);

    const particles: Particle[] = Array.from(
      { length: 76 },
      (_, index) => {
        const ring = index % 3;
        return {
          baseAngle: (index / 76) * Math.PI * 2,
          baseRadius: 22 + ring * 16 + (index % 7) * 1.8,
          speed:
            (ring === 1 ? -1 : 1) *
            (0.004 + (index % 5) * 0.0012),
          size: 1.1 + (index % 3) * 0.55,
          phase: index * 0.7,
          color:
            PARTICLE_COLORS[
              index % PARTICLE_COLORS.length
            ] ?? "#f16322",
        };
      },
    );

    let frame = 0;
    let animationId = 0;

    function draw(): void {
      if (!context) return;
      context.clearRect(0, 0, width, height);
      const centerX = width / 2;
      const centerY = height / 2;
      const pointer = pointerReference.current;

      for (const particle of particles) {
        const angle =
          particle.baseAngle + frame * particle.speed;
        const wobble =
          Math.sin(frame * 0.03 + particle.phase) * 3.5;
        const radius = particle.baseRadius + wobble;
        let targetX = centerX + Math.cos(angle) * radius;
        let targetY = centerY + Math.sin(angle) * radius;

        if (pointer.active) {
          const deltaX = pointer.x - targetX;
          const deltaY = pointer.y - targetY;
          const distance = Math.hypot(deltaX, deltaY);
          if (distance < 60 && distance > 1) {
            const pull = (1 - distance / 60) * 10;
            targetX += (deltaX / distance) * pull;
            targetY += (deltaY / distance) * pull;
          }
        }

        context.beginPath();
        context.arc(
          targetX,
          targetY,
          particle.size,
          0,
          Math.PI * 2,
        );
        context.fillStyle = particle.color;
        context.globalAlpha =
          0.55 +
          Math.sin(frame * 0.04 + particle.phase) * 0.35;
        context.fill();
      }
      context.globalAlpha = 1;

      if (isStill) return;
      frame += 1;
      animationId = requestAnimationFrame(draw);
    }

    draw();
    return () => cancelAnimationFrame(animationId);
  }, [isStill]);

  return (
    <canvas
      ref={canvasReference}
      aria-hidden
      onPointerMove={(event) => {
        const box =
          event.currentTarget.getBoundingClientRect();
        pointerReference.current = {
          x: ((event.clientX - box.left) / box.width) * 160,
          y: ((event.clientY - box.top) / box.height) * 160,
          active: true,
        };
      }}
      onPointerLeave={() => {
        pointerReference.current.active = false;
      }}
      className={combineClassNames(
        "h-28 w-28 shrink-0 sm:h-32 sm:w-32",
        className,
      )}
    />
  );
}
