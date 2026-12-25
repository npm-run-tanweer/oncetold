/** 25 Dec 2026, in the person's time zone. */
export function formatDate(
  moment: string,
  timeZone: string,
): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone,
  })
    .format(new Date(moment))
    .replace("Sept", "Sep");
}

/** 25 Dec 2026, 10:32 */
export function formatDateAndTime(
  moment: string,
  timeZone: string,
): string {
  const time = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  }).format(new Date(moment));
  return `${formatDate(moment, timeZone)}, ${time}`;
}

export function isTimeZone(text: string): boolean {
  try {
    new Intl.DateTimeFormat("en", { timeZone: text });
    return text.length > 0;
  } catch {
    return false;
  }
}
