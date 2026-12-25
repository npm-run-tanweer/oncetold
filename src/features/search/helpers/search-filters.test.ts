import { describe, expect, it } from "vitest";

import {
  createFactListFilters,
  readSearchFilters,
} from "./search-filters";

const readFrom = (query: string) =>
  readSearchFilters(new URLSearchParams(query));

describe("the search page's address", () => {
  it("shows current facts of any age at first", () => {
    expect(
      createFactListFilters(readFrom(""), "Asia/Kolkata"),
    ).toEqual({ state: "current" });
  });

  it("counts days in the person's time zone", () => {
    const now = new Date("2026-12-25T20:00:00Z");
    expect(
      createFactListFilters(
        readFrom("saved=today&assistant=Claude"),
        "Asia/Kolkata",
        now,
      ),
    ).toMatchObject({
      sourceLabel: "Claude",
      savedFrom: "2026-12-25T18:30:00.000Z",
    });
    expect(
      createFactListFilters(
        readFrom("saved=last_7_days"),
        "UTC",
        now,
      ).savedFrom,
    ).toBe("2026-12-19T00:00:00.000Z");
  });

  it("finds facts about the person", () => {
    expect(
      createFactListFilters(
        readFrom("project=about_person"),
        "UTC",
      ),
    ).toMatchObject({
      about: "person",
      projectId: undefined,
    });
  });

  it("ignores values that don't exist", () => {
    expect(
      readFrom("kind=secret&saved=ever&state=gone"),
    ).toEqual({});
  });
});
