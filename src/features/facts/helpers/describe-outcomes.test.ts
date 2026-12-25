import { describe, expect, it } from "vitest";

import type { Fact } from "@/modules/facts/types/facts.types";

import {
  describeFinish,
  describeRestore,
  describeUndo,
} from "./describe-outcomes";

const EARLIER_FACT = {
  text: "Launch is on 15 March 2027.",
} as Fact;

describe("what the page says after a change", () => {
  it("names the fact that came back", () => {
    const message = describeUndo({
      removedFactIds: ["f_1"],
      restoredFacts: [EARLIER_FACT],
      skippedFacts: [],
    });
    expect(message).toEqual({
      title: "Removed 1 fact.",
      description:
        "Current again: Launch is on 15 March 2027.",
    });
  });

  it("says what was left alone, and why", () => {
    const message = describeUndo({
      removedFactIds: ["f_1", "f_2"],
      restoredFacts: [],
      skippedFacts: [
        { factId: "f_3", reason: "Something newer." },
        { factId: "f_4", reason: "Something newer." },
      ],
    });
    expect(message).toEqual({
      title: "Removed 2 facts.",
      description: "2 were left alone. Something newer.",
    });
  });

  it("is honest when nothing happened", () => {
    expect(
      describeFinish({
        status: "done",
        results: [
          {
            factId: "f_1",
            status: "unchanged",
            reason: "It was finished before.",
          },
        ],
      }),
    ).toEqual({
      title: "Nothing was changed.",
      description: "It was finished before.",
    });
    expect(
      describeFinish({
        status: "refused",
        reason: "Too many changes this hour.",
      }).title,
    ).toBe("Too many changes this hour.");
  });

  it("counts one and several", () => {
    const restore = (restoredFactIds: string[]) =>
      describeRestore({ restoredFactIds, skippedFacts: [] })
        .title;
    expect(restore(["f_1"])).toBe(
      "1 fact is current again.",
    );
    expect(restore(["f_1", "f_2"])).toBe(
      "2 facts are current again.",
    );
  });
});
