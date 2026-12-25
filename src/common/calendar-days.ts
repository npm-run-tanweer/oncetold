/** The last days up to today, as the person counts them. */
export function listLastDays(
  count: number,
  timeZone: string,
  now: Date = new Date(),
): string[] {
  const writeDay = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const today = new Date(`${writeDay.format(now)}T00:00Z`);
  return Array.from({ length: count }, (_, index) => {
    const day = new Date(today);
    day.setUTCDate(day.getUTCDate() - (count - 1 - index));
    return day.toISOString().slice(0, 10);
  });
}

/** The moment a day begins in the person's time zone. */
export function findStartOfDay(
  day: string,
  timeZone: string,
): Date {
  const offset = new Intl.DateTimeFormat("en", {
    timeZone,
    timeZoneName: "longOffset",
  })
    .formatToParts(new Date(`${day}T00:00Z`))
    .find((part) => part.type === "timeZoneName")
    // GMT+05:30, or only GMT without a difference
    ?.value.slice("GMT".length);
  return new Date(`${day}T00:00:00${offset || "Z"}`);
}
