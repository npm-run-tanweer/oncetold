import Link from "next/link";

import { SourceName } from "@/components/assistants/source-name";
import { formatTime } from "@/components/dates/format-moments";
import { useTimeZone } from "@/components/dates/time-zone";
import { websitePages } from "@/configuration/website-pages";
import { useSpaces } from "@/features/spaces/hooks/use-spaces";
import type { ActivityEntry } from "@/modules/activity/types/activity.types";

import { describeActivity } from "../helpers/describe-activity";

/** One line: when, who, and what they did. */
export function ActivityRow({
  entry,
}: {
  entry: ActivityEntry;
}) {
  const timeZone = useTimeZone();
  const { beforePlace, hasPlace, afterPlace } =
    describeActivity(entry);
  return (
    <li className="grid grid-cols-[3.25rem_minmax(0,1fr)] items-baseline gap-2 border-t py-3">
      <time
        dateTime={entry.at}
        className="text-sm text-muted-foreground tabular-nums"
      >
        {formatTime(entry.at, timeZone)}
      </time>
      <p className="leading-relaxed">
        <SourceName
          label={entry.sourceLabel}
          className="text-[0.9375rem]"
        />{" "}
        {beforePlace}
        {hasPlace ? (
          <>
            {" "}
            <ActivityPlace entry={entry} />
          </>
        ) : null}
        {afterPlace ? ` ${afterPlace}` : null}
      </p>
    </li>
  );
}

function ActivityPlace({
  entry: { projectId, projectName, spaceId },
}: {
  entry: ActivityEntry;
}) {
  const { data: spaces = [] } = useSpaces();
  if (projectId && projectName) {
    return (
      <Link
        href={websitePages.project(projectId)}
        className="underline decoration-border-strong underline-offset-4 hover:decoration-foreground"
      >
        {projectName}
      </Link>
    );
  }
  if (projectId) return "a deleted project";
  return (
    spaces.find(({ id }) => id === spaceId)?.name ??
    "your facts"
  );
}
