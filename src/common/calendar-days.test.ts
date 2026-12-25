import { describe, expect, it } from "vitest";

import {
  findStartOfDay,
  listLastDays,
} from "./calendar-days";

describe("days in the person's time zone", () => {
  it("ends with today", () => {
    const lateEvening = new Date("2026-12-31T20:00:00Z");
    expect(
      listLastDays(3, "Asia/Kolkata", lateEvening),
    ).toEqual(["2026-12-30", "2026-12-31", "2027-01-01"]);
    expect(
      listLastDays(2, "America/New_York", lateEvening),
    ).toEqual(["2026-12-30", "2026-12-31"]);
  });

  it.each([
    ["2026-12-25", "UTC", "2026-12-25T00:00:00.000Z"],
    [
      "2026-12-25",
      "Asia/Kolkata",
      "2026-12-24T18:30:00.000Z",
    ],
    [
      "2026-12-25",
      "America/New_York",
      "2026-12-25T05:00:00.000Z",
    ],
    // The clocks change on this day, but after midnight.
    [
      "2026-03-29",
      "Europe/Berlin",
      "2026-03-28T23:00:00.000Z",
    ],
  ])("finds where %s begins in %s", (day, zone, start) => {
    expect(findStartOfDay(day, zone).toISOString()).toBe(
      start,
    );
  });
});
