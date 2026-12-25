import { expect, it } from "vitest";

import { fillDays } from "./fill-days";

it("shows measured days, and the ones before them", () => {
  const days = fillDays(
    [
      {
        day: "2026-12-24",
        minutesUp: 1430,
        minutesMeasured: 1440,
      },
      {
        day: "2026-12-25",
        minutesUp: 60,
        minutesMeasured: 60,
      },
    ],
    new Date("2026-12-25T01:00:00Z"),
    3,
  );
  expect(
    days.map(({ day, state, minutesDown }) => [
      day,
      state,
      minutesDown,
    ]),
  ).toEqual([
    ["2026-12-23", "unmeasured", 0],
    ["2026-12-24", "down", 10],
    ["2026-12-25", "up", 0],
  ]);
});
