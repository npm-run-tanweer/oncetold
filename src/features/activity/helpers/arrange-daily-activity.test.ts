import { describe, expect, it } from "vitest";

import { arrangeDailyActivity } from "./arrange-daily-activity";

const createRow = (
  day: string,
  sourceLabel: string,
  savedCount: number,
) => ({ day, sourceLabel, savedCount, readCount: 1 });

describe("the activity chart", () => {
  it("counts connections of one assistant together", () => {
    const { days, sources } = arrangeDailyActivity(
      [
        createRow("2026-12-24", "Claude", 2),
        createRow("2026-12-24", "Work Claude", 3),
        createRow("2026-12-25", "Grok", 1),
        createRow("2026-12-25", "Some editor", 4),
      ],
      "savedCount",
      ["2026-12-24", "2026-12-25"],
    );
    expect(days).toEqual([
      { day: "2026-12-24", counts: { claude: 5 } },
      {
        day: "2026-12-25",
        counts: { grok: 1, other: 4 },
      },
    ]);
    expect(
      sources.map(({ name, total }) => [name, total]),
    ).toEqual([
      ["Claude", 5],
      ["Grok", 1],
      ["Other tools", 4],
    ]);
  });

  it("leaves out days it doesn't show and empty rows", () => {
    const { sources } = arrangeDailyActivity(
      [
        createRow("2026-11-01", "Claude", 2),
        createRow("2026-12-25", "Grok", 0),
      ],
      "savedCount",
      ["2026-12-25"],
    );
    expect(sources).toEqual([]);
  });
});
