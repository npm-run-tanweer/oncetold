"use client";

import { motion, useReducedMotion } from "motion/react";

import { combineClassNames } from "@/components/helpers/combine-class-names";

const LAYERS = [
  { label: "01 Capture", yOffset: 108 },
  { label: "02 Verify", yOffset: 78 },
  { label: "03 Store", yOffset: 48 },
  { label: "04 Sync", yOffset: 18 },
] as const;

const CENTER_X = 120;
const HALF_WIDTH = 72;
const HALF_DEPTH = 30;
const THICKNESS = 7;

function pickTopStroke(
  isActive: boolean,
  isPassed: boolean,
): string {
  if (isActive) return "var(--accent)";
  return isPassed
    ? "var(--border-strong)"
    : "var(--border)";
}

function pickDotFill(
  isActive: boolean,
  isPassed: boolean,
): string {
  if (isActive) return "var(--accent)";
  return isPassed
    ? "var(--foreground)"
    : "var(--muted-foreground)";
}

function buildDiamond(centerY: number): string {
  return [
    `${CENTER_X},${centerY - HALF_DEPTH}`,
    `${CENTER_X + HALF_WIDTH},${centerY}`,
    `${CENTER_X},${centerY + HALF_DEPTH}`,
    `${CENTER_X - HALF_WIDTH},${centerY}`,
  ].join(" ");
}

function buildSideLeft(centerY: number): string {
  return [
    `${CENTER_X - HALF_WIDTH},${centerY}`,
    `${CENTER_X},${centerY + HALF_DEPTH}`,
    `${CENTER_X},${centerY + HALF_DEPTH + THICKNESS}`,
    `${CENTER_X - HALF_WIDTH},${centerY + THICKNESS}`,
  ].join(" ");
}

function buildSideRight(centerY: number): string {
  return [
    `${CENTER_X + HALF_WIDTH},${centerY}`,
    `${CENTER_X},${centerY + HALF_DEPTH}`,
    `${CENTER_X},${centerY + HALF_DEPTH + THICKNESS}`,
    `${CENTER_X + HALF_WIDTH},${centerY + THICKNESS}`,
  ].join(" ");
}

/**
 * Projected isometric technical stack illustrating
 * layered context verification and sync.
 */
export function IsometricDiagram({
  activeIndex = 3,
  className,
}: {
  activeIndex?: number;
  className?: string;
}) {
  const isStill = useReducedMotion();

  return (
    <svg
      aria-hidden
      viewBox="0 0 240 165"
      fill="none"
      className={combineClassNames(
        "h-auto w-full overflow-visible",
        className,
      )}
    >
      <line
        x1={CENTER_X}
        y1={8}
        x2={CENTER_X}
        y2={156}
        stroke="var(--border)"
        strokeWidth="1"
        strokeDasharray="2 3"
      />

      {LAYERS.map((layer, index) => {
        const isActive = index === activeIndex;
        const isPassed = index < activeIndex;
        const lift = isActive ? -6 : 0;

        return (
          <motion.g
            key={layer.label}
            initial={false}
            animate={{ y: lift }}
            transition={
              isStill
                ? { duration: 0 }
                : {
                    type: "spring",
                    stiffness: 220,
                    damping: 24,
                  }
            }
          >
            <polygon
              points={buildSideLeft(layer.yOffset)}
              fill={
                isActive
                  ? "var(--accent-panel)"
                  : "var(--panel)"
              }
              stroke={
                isActive
                  ? "var(--accent)"
                  : "var(--border-strong)"
              }
              strokeWidth="0.9"
            />
            <polygon
              points={buildSideRight(layer.yOffset)}
              fill={
                isActive
                  ? "var(--accent-border)"
                  : "var(--panel-strong)"
              }
              stroke={
                isActive
                  ? "var(--accent)"
                  : "var(--border-strong)"
              }
              strokeWidth="0.9"
            />
            <polygon
              points={buildDiamond(layer.yOffset)}
              fill={
                isActive
                  ? "var(--accent-panel)"
                  : "var(--background)"
              }
              stroke={pickTopStroke(isActive, isPassed)}
              strokeWidth={isActive ? "1.3" : "0.9"}
            />

            <line
              x1={CENTER_X - 36}
              y1={layer.yOffset}
              x2={CENTER_X + 36}
              y2={layer.yOffset}
              stroke={
                isActive ? "var(--accent)" : "var(--border)"
              }
              strokeWidth="0.7"
              strokeDasharray="2 3"
            />
            <line
              x1={CENTER_X}
              y1={layer.yOffset - 15}
              x2={CENTER_X}
              y2={layer.yOffset + 15}
              stroke={
                isActive ? "var(--accent)" : "var(--border)"
              }
              strokeWidth="0.7"
              strokeDasharray="2 3"
            />
            <circle
              cx={CENTER_X}
              cy={layer.yOffset}
              r={isActive ? "3.2" : "2"}
              fill={pickDotFill(isActive, isPassed)}
            />
            <text
              x={CENTER_X + HALF_WIDTH + 8}
              y={layer.yOffset + 3}
              fill={
                isActive
                  ? "var(--accent)"
                  : "var(--muted-foreground)"
              }
              fontSize="8"
              fontFamily="var(--font-mono)"
            >
              {String(index + 1).padStart(2, "0")}
            </text>
          </motion.g>
        );
      })}
    </svg>
  );
}
