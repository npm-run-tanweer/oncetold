import Link from "next/link";

import { combineClassNames } from "@/components/helpers/combine-class-names";
import {
  sectionTitleStyle,
  sectionWidthStyle,
} from "@/components/page/section-styles";
import { publicPages } from "@/configuration/public-pages";
import { NextPage } from "@/features/website-frame/components/next-page";
import { PageOpening } from "@/features/website-frame/components/page-opening";
import type { ServiceStatus } from "@/modules/service-status/types/service-status.types";

import { statusTexts } from "../content/status-texts";
import { fillDays } from "../helpers/fill-days";
import { StatusRefresh } from "./status-refresh";
import { UptimeChart } from "./uptime-chart";

const DAYS_SHOWN = 90;
const TIME_FORMAT = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});

/** How the service is doing, now and in the past. */
export function StatusPage({
  status: { isWorking, checkedAt, days },
  shareUp,
}: {
  status: ServiceStatus;
  /** In percent, or null when nothing was measured. */
  shareUp: number | null;
}) {
  const { measurement, outage } = statusTexts;
  return (
    <>
      <StatusRefresh />
      <PageOpening
        pageKey="status"
        title={
          isWorking
            ? statusTexts.working
            : statusTexts.notWorking
        }
        text={
          isWorking
            ? statusTexts.workingText
            : statusTexts.notWorkingText
        }
      >
        <p className="tabular-nums">
          {statusTexts.checkedAt}{" "}
          <time dateTime={checkedAt.toISOString()}>
            {TIME_FORMAT.format(checkedAt)} UTC
          </time>
        </p>
      </PageOpening>
      <section
        className={combineClassNames(
          sectionWidthStyle,
          "grid gap-10 pt-20 sm:pt-28",
        )}
      >
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
          <h2 className={sectionTitleStyle}>
            {statusTexts.history}
          </h2>
          <p className="text-xl">
            {shareUp === null
              ? statusTexts.noHistory
              : statusTexts.uptime(shareUp)}
          </p>
        </div>
        <UptimeChart
          days={fillDays(days, checkedAt, DAYS_SHOWN)}
        />
      </section>
      <section
        className={combineClassNames(
          sectionWidthStyle,
          "grid gap-x-16 gap-y-14 pt-24 sm:pt-32 lg:grid-cols-2",
        )}
      >
        <PointList {...measurement}>
          <Link
            href={`${publicPages.apiReference.address}#health`}
            className="w-fit rounded-sm underline decoration-border-strong underline-offset-4 hover:decoration-foreground"
          >
            {measurement.link}
          </Link>
        </PointList>
        <PointList {...outage} />
      </section>
      <NextPage pageKey="status" />
    </>
  );
}

function PointList({
  title,
  points,
  children,
}: {
  title: string;
  points: string[];
  children?: React.ReactNode;
}) {
  return (
    <div className="grid content-start gap-5">
      <h3 className="text-3xl tracking-[-0.04em]">
        {title}
      </h3>
      <ul className="border-b">
        {points.map((point) => (
          <li
            key={point}
            className="border-t py-4 text-[1.0625rem] leading-relaxed text-muted-foreground"
          >
            {point}
          </li>
        ))}
      </ul>
      {children}
    </div>
  );
}
