import { describe, expect, it } from "vitest";

import {
  isLikelyPreference,
  splitIntoLines,
} from "./split-into-lines";

describe("pasted memories", () => {
  it("become single lines without marks or headings", () => {
    const pasted = [
      "# What I remember",
      "**Work:**",
      "- Builds a court booking app",
      "* **Launch** is on 15 March 2027",
      "1. Prefers short answers",
      "12) Uses Postgres 18",
      "",
      "• Prefers short answers",
      "3 people work on it",
    ].join("\r\n");
    expect(splitIntoLines(pasted)).toEqual([
      "Builds a court booking app",
      "Launch is on 15 March 2027",
      "Prefers short answers",
      "Uses Postgres 18",
      "3 people work on it",
    ]);
  });

  it("lose no line, however many there are", () => {
    const pasted = Array.from(
      { length: 500 },
      (_, index) => `Line ${index}`,
    ).join("\n");
    expect(splitIntoLines(pasted)).toHaveLength(500);
  });

  it("are guessed to be preferences by their words", () => {
    expect(isLikelyPreference("Never adds emojis")).toBe(
      true,
    );
    expect(isLikelyPreference("Lives in Pune")).toBe(false);
  });
});
