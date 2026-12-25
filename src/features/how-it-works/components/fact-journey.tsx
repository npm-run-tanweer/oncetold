"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";
import { useRef, useState } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";
import {
  ScrollTrigger,
  useGSAP,
} from "@/components/motion/gsap";
import { SectionHeading } from "@/components/page/section-heading";
import { sectionWidthStyle } from "@/components/page/section-styles";
import { IsometricDiagram } from "@/components/shapes/isometric-diagram";

import {
  factJourneyTexts,
  type JourneyStop,
  journeyStops,
} from "../content/fact-journey";

const MIDDLE = "55%";
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

/**
 * Scroll-linked journey following one fact through an
 * animated isometric layer stack.
 */
export function FactJourney() {
  const listReference = useRef<HTMLOListElement>(null);
  const [position, setPosition] = useState(0);
  const isStill = useReducedMotion();
  const current = journeyStops[position] ?? journeyStops[0];
  const progress =
    ((position + 1) / journeyStops.length) * 100;

  useGSAP(
    () => {
      const stops = listReference.current?.children ?? [];
      for (const [index, stop] of [...stops].entries()) {
        ScrollTrigger.create({
          trigger: stop,
          start: `top ${MIDDLE}`,
          end: `bottom ${MIDDLE}`,
          onToggle: ({ isActive }) => {
            if (isActive) setPosition(index);
          },
        });
      }
    },
    { scope: listReference },
  );

  return (
    <section
      className={combineClassNames(
        sectionWidthStyle,
        "pt-16 sm:pt-24",
      )}
    >
      <SectionHeading
        title={factJourneyTexts.title}
        text={factJourneyTexts.text}
      />
      <div className="mt-10 grid gap-x-14 sm:mt-14 lg:grid-cols-[24rem_minmax(0,1fr)]">
        <div className="hidden lg:block">
          <div className="sticky top-24 grid gap-4">
            <div
              aria-hidden
              className="flex h-[22rem] flex-col items-center justify-center gap-4 rounded-xl border bg-panel p-6"
            >
              <IsometricDiagram
                activeIndex={position}
                className="max-w-[16rem]"
              />
              <AnimatePresence mode="wait">
                <motion.div
                  key={current?.key}
                  initial={
                    isStill ? false : { opacity: 0, y: 8 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    isStill
                      ? undefined
                      : { opacity: 0, y: -8 }
                  }
                  transition={{
                    duration: 0.28,
                    ease: EASE_OUT,
                  }}
                  className="text-center"
                >
                  <p className="font-mono text-[0.6875rem] tracking-[0.06em] text-accent uppercase">
                    Step {position + 1} /{" "}
                    {journeyStops.length}
                  </p>
                  <p className="mt-1 font-serif text-xl text-foreground">
                    {current?.title}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="grid gap-2 rounded-xl border bg-panel p-4">
              <div className="h-1 w-full overflow-hidden rounded-full bg-panel-strong">
                <motion.div
                  className="h-full bg-accent"
                  animate={{ width: `${progress}%` }}
                  transition={{
                    type: "spring",
                    stiffness: 220,
                    damping: 26,
                  }}
                />
              </div>
              <ol className="flex justify-between font-mono text-[0.6875rem]">
                {journeyStops.map((stop, index) => (
                  <li
                    key={stop.key}
                    className={combineClassNames(
                      "transition-colors duration-200",
                      index <= position
                        ? "text-accent"
                        : "text-muted-foreground",
                    )}
                  >
                    0{index + 1}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        <ol
          ref={listReference}
          className="grid gap-12 lg:gap-0 lg:py-8"
        >
          {journeyStops.map((stop, index) => (
            <JourneyStopItem
              key={stop.key}
              stop={stop}
              stepNumber={index + 1}
              isActive={index === position}
              isStill={Boolean(isStill)}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}

function JourneyStopItem({
  stop: { title, text, exhibit },
  stepNumber,
  isActive,
  isStill,
}: {
  stop: JourneyStop;
  stepNumber: number;
  isActive: boolean;
  isStill: boolean;
}) {
  return (
    <motion.li
      initial={isStill ? false : { opacity: 0.55, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.4, ease: EASE_OUT }}
      className="grid content-center gap-3.5 lg:min-h-[42svh]"
    >
      <span className="font-mono text-[0.6875rem] tracking-[0.06em] text-accent uppercase lg:hidden">
        Step {stepNumber}
      </span>
      <h3
        className={combineClassNames(
          "font-serif text-2xl leading-tight tracking-[-0.015em] transition-colors duration-200 sm:text-3xl",
          isActive
            ? "text-foreground"
            : "text-foreground/80",
        )}
      >
        {title}
      </h3>
      <p className="max-w-[34rem] text-[0.9375rem] leading-relaxed text-muted-foreground">
        {text}
      </p>
      <figure
        className={combineClassNames(
          "mt-1 grid gap-2 rounded-xl border p-4 transition-colors duration-200 sm:p-5",
          isActive
            ? "border-accent-border bg-accent-panel/60"
            : "bg-panel",
        )}
      >
        <figcaption className="font-mono text-[0.6875rem] text-muted-foreground">
          {exhibit.label}
        </figcaption>
        <p
          className={combineClassNames(
            exhibit.isCode
              ? "font-mono text-xs leading-relaxed whitespace-pre-wrap"
              : "text-base leading-snug",
            exhibit.isCrossedOut &&
              "text-muted-foreground line-through",
          )}
        >
          {exhibit.text}
        </p>
      </figure>
    </motion.li>
  );
}
