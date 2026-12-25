"use client";

import { useRef, useState } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";
import {
  ScrollTrigger,
  useGSAP,
} from "@/components/motion/gsap";
import { SectionHeading } from "@/components/page/section-heading";
import { sectionWidthStyle } from "@/components/page/section-styles";
import { FlatShape } from "@/components/shapes/flat-shape";
import { MorphingShape } from "@/components/shapes/morphing-shape";

import {
  factJourneyTexts,
  type JourneyStop,
  journeyStops,
} from "../content/fact-journey";

/** A stop counts while it crosses the middle. */
const MIDDLE = "55%";

/**
 * Follows one fact. The layer on the left stays and turns
 * into the shape of the stop that you are reading.
 */
export function FactJourney() {
  const listReference = useRef<HTMLOListElement>(null);
  const [position, setPosition] = useState(0);
  const current = journeyStops[position] ?? journeyStops[0];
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
        "pt-20 sm:pt-32",
      )}
    >
      <SectionHeading
        title={factJourneyTexts.title}
        text={factJourneyTexts.text}
      />
      <div className="mt-12 grid gap-x-20 sm:mt-20 lg:grid-cols-2">
        <div className="hidden lg:block">
          <div
            aria-hidden
            className="sticky top-24 flex h-[calc(100svh-8rem)] max-h-[44rem] items-center justify-center rounded-xl border border-accent-border bg-accent-panel text-accent"
          >
            <MorphingShape
              shape={current?.shape ?? "speech"}
              className="h-[52%]"
            />
          </div>
        </div>
        <ol
          ref={listReference}
          className="grid gap-16 lg:gap-0 lg:py-[10svh]"
        >
          {journeyStops.map((stop) => (
            <JourneyStopItem key={stop.key} stop={stop} />
          ))}
        </ol>
      </div>
    </section>
  );
}

function JourneyStopItem({
  stop: { title, text, shape, exhibit },
}: {
  stop: JourneyStop;
}) {
  return (
    <li className="grid content-center gap-5 lg:min-h-[62svh]">
      <span className="flex size-14 items-center justify-center rounded-lg bg-accent-panel text-accent lg:hidden">
        <FlatShape shape={shape} className="size-7" />
      </span>
      <h3 className="text-3xl leading-[1.08] tracking-[-0.04em] sm:text-4xl">
        {title}
      </h3>
      <p className="max-w-[34rem] text-lg leading-relaxed text-muted-foreground">
        {text}
      </p>
      <figure className="mt-2 grid gap-3 rounded-lg border bg-panel p-5 sm:p-6">
        <figcaption className="font-mono text-xs text-muted-foreground">
          {exhibit.label}
        </figcaption>
        <p
          className={combineClassNames(
            exhibit.isCode
              ? "font-mono text-sm leading-relaxed whitespace-pre-wrap"
              : "text-xl leading-snug",
            exhibit.isCrossedOut &&
              "text-muted-foreground line-through",
          )}
        >
          {exhibit.text}
        </p>
      </figure>
    </li>
  );
}
