"use client";

import Image, { type StaticImageData } from "next/image";
import { useState } from "react";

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

/** Pictures of the real website, one at a time. */
export function DashboardSection() {
  const [viewKey, setViewKey] =
    useState<DashboardViewKey>("project");
  const view =
    dashboardViews.find(({ key }) => key === viewKey) ??
    dashboardViews[0];
  return (
    <section
      className={combineClassNames(
        sectionWidthStyle,
        "pt-28 sm:pt-44",
      )}
    >
      <div className="grid justify-items-center gap-6 text-center">
        <h2 className={sectionTitleStyle}>
          {dashboardTexts.title}
        </h2>
        <p
          aria-live="polite"
          className="max-w-[38rem] text-lg leading-relaxed text-muted-foreground max-sm:min-h-[5.5em] sm:min-h-[2.75em]"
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
      <figure className="mt-10 grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-xl border border-accent-border bg-accent-panel pt-4 pl-4 sm:mt-14 sm:px-10 sm:pt-10 lg:px-16 lg:pt-14">
        <div className="grid overflow-hidden rounded-tl-lg border border-b-0 bg-background sm:rounded-t-lg">
          {dashboardViews.map(({ key, light, dark }) => (
            <div
              key={key}
              aria-hidden={key !== viewKey}
              className={combineClassNames(
                "col-start-1 row-start-1 transition-[opacity,transform] duration-300 ease-out",
                key !== viewKey &&
                  "translate-y-3 opacity-0",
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
          ))}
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
      sizes="(min-width: 96rem) 84rem, (min-width: 40rem) 90vw, 60rem"
      className={combineClassNames(
        "h-[28rem] w-full object-cover object-[32%_0] sm:h-auto",
        className,
      )}
    />
  );
}
