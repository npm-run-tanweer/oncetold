"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";

import { useCurrentSection } from "../hooks/use-current-section";
import type { DocumentationSection } from "../types/documentation.types";

const ROW_HEIGHT = 30;
const RAIL_LEFT = 8;
const PLANE_REST_ANGLE = 90;

/**
 * Animated Rail TOC inspired by Rare UI: a connected SVG
 * rail fills solidly behind the active heading while a
 * gliding plane indicator reverses direction on scroll up.
 */
export function SectionList({
  sections,
}: {
  sections: Pick<DocumentationSection, "id" | "title">[];
}) {
  const sectionIds = sections.map(({ id }) => id).join(" ");
  const currentId =
    useCurrentSection(sectionIds) ?? sections[0]?.id;
  const activeIndex = Math.max(
    0,
    sections.findIndex(({ id }) => id === currentId),
  );
  const previousIndexReference = useRef(activeIndex);
  const [direction, setDirection] = useState<"down" | "up">(
    "down",
  );
  const isStill = useReducedMotion();

  useEffect(() => {
    if (activeIndex < previousIndexReference.current) {
      setDirection("up");
    } else if (
      activeIndex > previousIndexReference.current
    ) {
      setDirection("down");
    }
    previousIndexReference.current = activeIndex;
  }, [activeIndex]);

  const geometry = useMemo(() => {
    const height = Math.max(
      ROW_HEIGHT,
      sections.length * ROW_HEIGHT,
    );
    const startY = ROW_HEIGHT / 2;
    const endY = height - ROW_HEIGHT / 2;
    const path = `M ${RAIL_LEFT} ${startY} L ${RAIL_LEFT} ${endY}`;
    const progress =
      sections.length <= 1
        ? 1
        : activeIndex / (sections.length - 1);
    const indicatorY = startY + activeIndex * ROW_HEIGHT;
    return { height, path, progress, indicatorY };
  }, [sections.length, activeIndex]);

  const headingAngle =
    direction === "up"
      ? -PLANE_REST_ANGLE
      : PLANE_REST_ANGLE;

  return (
    <div className="relative">
      <svg
        aria-hidden
        width="18"
        height={geometry.height}
        viewBox={`0 0 18 ${geometry.height}`}
        className="pointer-events-none absolute top-0 left-0 overflow-visible"
      >
        <path
          d={geometry.path}
          fill="none"
          stroke="var(--border)"
          strokeWidth="1.5"
          strokeDasharray="3 4"
          strokeLinecap="round"
        />
        <motion.path
          d={geometry.path}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.5"
          strokeLinecap="round"
          initial={false}
          animate={{ pathLength: geometry.progress }}
          transition={
            isStill
              ? { duration: 0 }
              : {
                  type: "spring",
                  stiffness: 260,
                  damping: 30,
                }
          }
        />
        <motion.g
          initial={false}
          animate={{
            y: geometry.indicatorY,
            rotate: headingAngle,
          }}
          transition={
            isStill
              ? { duration: 0 }
              : {
                  type: "spring",
                  stiffness: 280,
                  damping: 26,
                }
          }
          style={{
            originX: `${RAIL_LEFT}px`,
            originY: "0px",
          }}
        >
          <path
            d={`M ${RAIL_LEFT + 5} 0 L ${RAIL_LEFT - 4} -4 L ${RAIL_LEFT - 2} 0 L ${RAIL_LEFT - 4} 4 Z`}
            fill="var(--accent)"
          />
        </motion.g>
      </svg>

      <ul className="grid">
        {sections.map(({ id, title }, index) => {
          const isCurrent = id === currentId;
          const isPassed = index < activeIndex;
          return (
            <li
              key={id}
              style={{ height: ROW_HEIGHT }}
              className="flex items-center"
            >
              <a
                href={`#${id}`}
                onClick={(event) => {
                  const target = document.querySelector(
                    `#${CSS.escape(id)}`,
                  );
                  if (!target) return;
                  event.preventDefault();
                  target.scrollIntoView({
                    behavior: isStill ? "auto" : "smooth",
                    block: "start",
                  });
                  history.replaceState(null, "", `#${id}`);
                }}
                aria-current={
                  isCurrent ? "location" : undefined
                }
                className={combineClassNames(
                  "block truncate rounded-sm pl-7 text-[0.8125rem] leading-tight transition-colors duration-150 hover:text-foreground",
                  isCurrent && "text-accent",
                  !isCurrent &&
                    isPassed &&
                    "text-foreground/80",
                  !isCurrent &&
                    !isPassed &&
                    "text-muted-foreground",
                )}
              >
                {title}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
