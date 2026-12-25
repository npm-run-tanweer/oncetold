"use client";

import { useInView, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";
import { ProductMark } from "@/components/layout/product-mark";
import { SectionHeading } from "@/components/page/section-heading";
import { sectionWidthStyle } from "@/components/page/section-styles";
import { product } from "@/configuration/product";
import { publicPages } from "@/configuration/public-pages";

import {
  factRouteTexts,
  type RouteStop,
  routeStops,
  type Teller,
  TELLERS,
  type ToldFact,
  toldFacts,
} from "../content/fact-route";
import {
  drawRoute,
  findCentre,
} from "../helpers/draw-route";
import { RouteLines } from "./route-lines";
import { StopMark } from "./stop-mark";
import { findTellerName, TellerMark } from "./teller-mark";

/** 0 is the line in, then the stops, then the line out. */
const LAST_MOMENT = routeStops.length + 1;
const FOR_EACH_MOMENT = 850;
const BEFORE_THE_NEXT_TELLER = 3200;

const NODES = { count: TELLERS.length, gap: 16 };
/** The frame's own heading is as high as 3rem. */
const STOPS = { count: routeStops.length, gap: 0, top: 48 };
const ENTRANCE = findCentre(0, STOPS);
const EXIT = findCentre(routeStops.length - 1, STOPS);

const nodeStyle =
  "flex h-12 w-full items-center gap-2.5 rounded-lg border px-3 text-left text-xs lg:h-full";

/**
 * The whole product as one picture: a fact goes in on the
 * left, passes four stops, and comes out on the right.
 */
export function FactRouteSection() {
  const pictureReference = useRef<HTMLDivElement>(null);
  const isInView = useInView(pictureReference, {
    amount: 0.4,
  });
  const isStill = useReducedMotion();
  const [teller, setTeller] = useState<Teller>("claude");
  const [moment, setMoment] = useState(LAST_MOMENT);
  const [hasBeenChosen, setHasBeenChosen] = useState(false);

  useEffect(() => {
    if (isStill || !isInView) return;
    const timers = Array.from(
      { length: LAST_MOMENT + 1 },
      (_, index) =>
        setTimeout(
          () => setMoment(index),
          index * FOR_EACH_MOMENT,
        ),
    );
    // Whoever has chosen one can look at it in peace.
    if (!hasBeenChosen) {
      timers.push(
        setTimeout(
          () => setTeller(findNextTeller(teller)),
          LAST_MOMENT * FOR_EACH_MOMENT +
            BEFORE_THE_NEXT_TELLER,
        ),
      );
    }
    return () => {
      for (const timer of timers) clearTimeout(timer);
    };
  }, [teller, isStill, isInView, hasBeenChosen]);

  const fact = toldFacts[teller];
  return (
    <section
      className={combineClassNames(
        sectionWidthStyle,
        "pt-20 sm:pt-28",
      )}
    >
      <SectionHeading
        title={factRouteTexts.title}
        text={factRouteTexts.text}
      />
      <div
        ref={pictureReference}
        className="mt-8 grid gap-3 sm:mt-10 lg:h-[29rem] lg:grid-cols-[11.5rem_4.5rem_minmax(0,1fr)_4.5rem_11.5rem] lg:gap-0"
      >
        <ul
          aria-label={factRouteTexts.tellersLabel}
          className="grid grid-cols-5 gap-2 lg:grid-cols-1 lg:grid-rows-5 lg:gap-4"
        >
          {TELLERS.map((key) => (
            <li key={key}>
              <button
                type="button"
                aria-pressed={key === teller}
                onClick={() => {
                  setHasBeenChosen(true);
                  setTeller(key);
                }}
                className={combineClassNames(
                  nodeStyle,
                  "cursor-pointer transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.98] max-lg:justify-center max-lg:px-0",
                  key === teller
                    ? "border-accent bg-accent-panel"
                    : "bg-panel text-muted-foreground hover:border-border-strong hover:text-foreground",
                )}
              >
                <TellerMark teller={key} />
                <span className="max-lg:sr-only">
                  {findTellerName(key)}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <RouteLines
          lines={sortLitLast(
            TELLERS.map((key, index) => ({
              path: drawRoute(
                findCentre(index, NODES),
                ENTRANCE,
              ),
              isLit: key === teller,
            })),
          )}
        />
        <div className="overflow-hidden rounded-lg border bg-panel lg:flex lg:flex-col">
          <p className="flex min-h-12 items-center gap-2.5 border-b px-5 py-2.5 max-lg:flex-wrap">
            <ProductMark size={18} />
            {product.name}
            <span
              key={fact.told}
              className="landing-step ml-auto font-mono text-xs text-muted-foreground"
            >
              “{fact.told}”
            </span>
          </p>
          <ol className="grid flex-1 lg:grid-rows-4">
            {routeStops.map((stop, index) => (
              <Stop
                key={stop.key}
                stop={stop}
                position={index + 1}
                hasArrived={moment > index}
                isCurrent={moment === index + 1}
                readout={describeStop(
                  stop,
                  fact,
                  findTellerName(teller),
                )}
              />
            ))}
          </ol>
        </div>
        <RouteLines
          lines={TELLERS.map((key, index) => ({
            path: drawRoute(EXIT, findCentre(index, NODES)),
            isLit: moment === LAST_MOMENT && key !== teller,
          }))}
        />
        <ul
          aria-label={factRouteTexts.answersLabel}
          className="grid gap-2 lg:grid-rows-5 lg:gap-4"
        >
          {TELLERS.map((key) => (
            <li
              key={key}
              className={combineClassNames(
                nodeStyle,
                "transition-colors duration-300",
                key === teller && "max-lg:hidden",
                moment === LAST_MOMENT && key !== teller
                  ? "border-accent-border bg-accent-panel"
                  : "bg-panel text-muted-foreground",
                key === teller &&
                  "border-dashed bg-transparent",
              )}
            >
              <TellerMark teller={key} />
              <span className="grid min-w-0 gap-0.5">
                {findTellerName(key)}
                {moment === LAST_MOMENT &&
                key !== teller ? (
                  <span className="landing-answer text-sm leading-snug text-muted-foreground">
                    {fact.answer}
                  </span>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <Link
        href={publicPages.howItWorks.address}
        className="mt-8 inline-block rounded-sm underline decoration-border-strong underline-offset-4 hover:decoration-foreground"
      >
        {factRouteTexts.more}
      </Link>
    </section>
  );
}

function Stop({
  stop: { title, text },
  position,
  hasArrived,
  isCurrent,
  readout,
}: {
  stop: RouteStop;
  position: number;
  hasArrived: boolean;
  isCurrent: boolean;
  readout: string[];
}) {
  return (
    <li
      className={combineClassNames(
        "grid gap-x-6 gap-y-3 px-5 py-5 transition-colors duration-300 not-last:border-b xl:grid-cols-[minmax(0,1fr)_15rem] xl:items-center xl:py-0",
        isCurrent && "bg-accent-panel",
      )}
    >
      <div className="flex items-center gap-4">
        <span
          className={combineClassNames(
            "transition-colors duration-300",
            hasArrived
              ? "text-accent"
              : "text-border-strong",
          )}
        >
          <StopMark quarters={position} />
        </span>
        <div className="grid gap-1">
          <h3 className="text-sm leading-tight tracking-[-0.01em]">
            {title}
          </h3>
          <p className="text-xs leading-snug text-muted-foreground">
            {text}
          </p>
        </div>
      </div>
      <p
        className={combineClassNames(
          "font-mono text-xs leading-[1.7] transition-opacity duration-300 max-xl:hidden",
          hasArrived ? "opacity-100" : "opacity-0",
        )}
      >
        {readout.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </p>
    </li>
  );
}

/** What happens to this fact at this stop, in short. */
function describeStop(
  { key }: RouteStop,
  { told, name, value, before }: ToldFact,
  tellerName: string,
): string[] {
  switch (key) {
    case "door": {
      return [
        `${tellerName.toLowerCase()}: signed in`,
        "space: Work",
      ];
    }
    case "check": {
      return [`length: ${told.length}`, "secrets: none"];
    }
    case "keep": {
      return before
        ? [`+ ${name}: ${value}`, `- ${name}: ${before}`]
        : [`+ ${name}: ${value}`];
    }
    case "hand-out": {
      return [`${name}: ${value}`, `from: ${tellerName}`];
    }
  }
}

function findNextTeller(teller: Teller): Teller {
  const next = TELLERS.indexOf(teller) + 1;
  return TELLERS[next] ?? TELLERS[0];
}

/** The line of the fact lies on top of the others. */
function sortLitLast<Line extends { isLit: boolean }>(
  lines: Line[],
): Line[] {
  return lines.toSorted(
    (first, second) =>
      Number(first.isLit) - Number(second.isLit),
  );
}
