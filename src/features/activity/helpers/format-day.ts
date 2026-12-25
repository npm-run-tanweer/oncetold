const writeDay = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

/** 2026-12-25 becomes 25 Dec. */
export function formatDay(day: string): string {
  return writeDay
    .format(new Date(`${day}T00:00Z`))
    .replace("Sept", "Sep");
}
