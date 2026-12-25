import { describe, expect, it } from "vitest";

import {
  createAccessChoices,
  createFirstChoices,
  describeAccess,
  listChosenAccess,
} from "./space-access";

const WORK = { id: "s_work", name: "Work" };
const HOME = { id: "s_home", name: "Personal" };

describe("what a connection may open", () => {
  it("starts with nothing when there is a choice", () => {
    expect(createFirstChoices([WORK, HOME])).toEqual({
      s_work: "none",
      s_home: "none",
    });
    expect(createFirstChoices([WORK])).toEqual({
      s_work: "read_and_save",
    });
  });

  it("sends only the spaces that are open", () => {
    const choices = createAccessChoices(
      [WORK, HOME],
      [{ spaceId: "s_home", level: "read" }],
    );
    expect(listChosenAccess(choices)).toEqual([
      { spaceId: "s_home", level: "read" },
    ]);
  });

  it("says it in a sentence", () => {
    expect(
      describeAccess(
        [
          { spaceId: "s_work", level: "read_and_save" },
          { spaceId: "s_home", level: "read" },
        ],
        [WORK, HOME],
      ),
    ).toBe("Reads and saves in Work. Reads Personal.");
    expect(describeAccess([], [WORK])).toBe(
      "Can't open any space.",
    );
  });
});
