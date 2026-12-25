"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useState } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";
import {
  sectionTitleStyle,
  sectionWidthStyle,
} from "@/components/page/section-styles";
import { SegmentedChoice } from "@/components/user-interface/segmented-choice";

import {
  dashboardTexts,
  type DashboardViewKey,
  dashboardViews,
} from "../content/dashboard";

const ADDRESS_BY_VIEW: Record<DashboardViewKey, string> = {
  home: "oncetold.app/home",
  project: "oncetold.app/projects/court-booking-app",
  connections: "oncetold.app/connections",
  activity: "oncetold.app/activity",
};

/** Real dashboard images framed inside a MacBook screen. */
export function DashboardSection() {
  const [viewKey, setViewKey] =
    useState<DashboardViewKey>("project");
  const [clockText, setClockText] = useState("9:41");
  const view =
    dashboardViews.find(({ key }) => key === viewKey) ??
    dashboardViews[0];

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockText(
        now.toLocaleTimeString([], {
          hour: "numeric",
          minute: "2-digit",
        }),
      );
    };
    updateClock();
    const interval = setInterval(updateClock, 30_000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section
      className={combineClassNames(
        sectionWidthStyle,
        "pt-20 sm:pt-28",
      )}
    >
      <div className="grid justify-items-center gap-4 text-center">
        <h2 className={sectionTitleStyle}>
          {dashboardTexts.title}
        </h2>
        <p
          aria-live="polite"
          className="max-w-[34rem] text-[0.9375rem] leading-relaxed text-muted-foreground max-sm:min-h-[4.5em] sm:min-h-[2.5em]"
        >
          {view.text}
        </p>
        <SegmentedChoice
          label={dashboardTexts.choiceLabel}
          value={viewKey}
          onValueChange={setViewKey}
          options={dashboardViews.map(({ key, label }) => ({
            value: key,
            label,
          }))}
        />
      </div>

      <figure className="mt-8 sm:mt-10">
        <div className="mx-auto max-w-[66rem] rounded-t-[1.35rem] border border-border-strong/60 bg-[#0d0c0b] p-2 sm:p-3">
          <div className="overflow-hidden rounded-[0.8rem] border bg-background">
            <div className="grid h-9 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b bg-panel px-3 sm:px-4">
              <span
                aria-hidden
                className="flex items-center gap-1.5"
              >
                <span className="size-2.5 rounded-full bg-[#ff5f57]/85" />
                <span className="size-2.5 rounded-full bg-[#febc2e]/85" />
                <span className="size-2.5 rounded-full bg-[#28c840]/85" />
              </span>

              <div className="mx-auto flex h-6 w-full max-w-[24rem] items-center justify-center gap-1.5 rounded-md border bg-background/80 px-2.5 font-mono text-[0.6875rem] text-muted-foreground">
                <svg
                  aria-hidden
                  viewBox="0 0 16 16"
                  fill="none"
                  className="size-3 shrink-0"
                >
                  <circle
                    cx="7"
                    cy="7"
                    r="4.25"
                    stroke="currentColor"
                    strokeWidth="1.3"
                  />
                  <path
                    d="M10.25 10.25L13 13"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="truncate">
                  {ADDRESS_BY_VIEW[viewKey]}
                </span>
              </div>

              <div className="flex items-center gap-2.5 text-muted-foreground">
                <svg
                  aria-hidden
                  viewBox="0 0 16 16"
                  fill="none"
                  className="hidden size-3.5 sm:block"
                >
                  <path
                    d="M2.5 11.5C4.5 9.5 11.5 9.5 13.5 11.5M4.5 8.75C6 7.25 10 7.25 11.5 8.75M6.5 6C7.3 5.2 8.7 5.2 9.5 6"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                  />
                </svg>
                <svg
                  aria-hidden
                  viewBox="0 0 20 14"
                  fill="none"
                  className="hidden h-3 w-4 sm:block"
                >
                  <rect
                    x="1"
                    y="2.5"
                    width="15.5"
                    height="9"
                    rx="2"
                    stroke="currentColor"
                    strokeWidth="1.25"
                  />
                  <rect
                    x="3.2"
                    y="4.7"
                    width="9.5"
                    height="4.6"
                    rx="0.7"
                    fill="currentColor"
                  />
                  <path
                    d="M18.2 5.2V8.8"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="font-mono text-[0.6875rem] text-foreground tabular-nums">
                  {clockText}
                </span>
              </div>
            </div>

            <div className="grid bg-background">
              {dashboardViews.map(
                ({ key, light, dark }) => (
                  <div
                    key={key}
                    aria-hidden={key !== viewKey}
                    className={combineClassNames(
                      "col-start-1 row-start-1 transition-[opacity,transform] duration-300 ease-out",
                      key !== viewKey &&
                        "translate-y-2 opacity-0",
                    )}
                  >
                    <DashboardPicture
                      picture={light}
                      label={view.label}
                      className="dark:hidden"
                    />
                    <DashboardPicture
                      picture={dark}
                      label={view.label}
                      className="not-dark:hidden"
                    />
                  </div>
                ),
              )}
            </div>
          </div>
        </div>

        <div
          aria-hidden
          className="relative mx-auto h-3.5 max-w-[71rem] rounded-b-xl border border-t-0 border-border-strong/50 bg-[#1a1816]"
        >
          <div className="mx-auto h-1.5 w-24 rounded-b-md bg-[#0d0c0b]" />
        </div>

        <figcaption className="sr-only">
          {dashboardTexts.note}
        </figcaption>
      </figure>
    </section>
  );
}

function DashboardPicture({
  picture,
  label,
  className,
}: {
  picture: StaticImageData;
  label: string;
  className: string;
}) {
  return (
    <Image
      src={picture}
      alt={`The page “${label}” of the website`}
      sizes="(min-width: 96rem) 66rem, (min-width: 40rem) 90vw, 60rem"
      className={combineClassNames(
        "h-[24rem] w-full object-cover object-[32%_0] sm:h-auto",
        className,
      )}
    />
  );
}
