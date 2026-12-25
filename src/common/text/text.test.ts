import { describe, expect, it } from "vitest";

import { cleanText, countCharacters } from "./clean-text";
import {
  createFactKey,
  createNameKey,
  haveSameNumbers,
} from "./comparison-keys";
import {
  findSearchTerms,
  splitIntoWords,
} from "./split-into-words";

describe("cleanText", () => {
  it("turns line breaks, tabs and runs of spaces into one space", () => {
    expect(
      cleanText("  Launch\r\n is\t\ton  12 April "),
    ).toBe("Launch is on 12 April");
  });

  it("removes characters that can hide text", () => {
    const hidden =
      "Pay\u{0}ments\u{202E} work\u{2066}\u{200B} in\u{FEFF} test\u{E0041}\u{E0042} mode";

    expect(cleanText(hidden)).toBe(
      "Payments work in test mode",
    );
  });

  it("keeps the joiners that emoji and Hindi need", () => {
    const family = "👩\u{200D}👩\u{200D}👧";
    const hindi = "क्\u{200D}ष";

    expect(cleanText(family)).toBe(family);
    expect(cleanText(hindi)).toBe(hindi);
  });

  it("treats both ways of writing an accent as the same", () => {
    expect(cleanText("Cafe\u{301}")).toBe("Café");
  });
});

describe("countCharacters", () => {
  it("counts an emoji as one character", () => {
    expect(countCharacters("🎾".repeat(500))).toBe(500);
  });
});

describe("comparison keys", () => {
  it("ignore capitals and a final full stop in a fact", () => {
    expect(createFactKey("Launch is on 12 April.")).toBe(
      createFactKey("LAUNCH is on 12 april"),
    );
    expect(createFactKey("予算は五十万円です。")).toBe(
      "予算は五十万円です",
    );
  });

  it("never become empty", () => {
    expect(createFactKey("...")).toBe("...");
  });

  it("ignore capitals, wide letters and spacing in a name", () => {
    expect(createNameKey("  Ｃourt   APP ")).toBe(
      "court app",
    );
  });

  it("keep names with different numbers apart", () => {
    expect(
      haveSameNumbers("website 2025", "website 2026"),
    ).toBe(false);
    expect(
      haveSameNumbers("court app", "the court app"),
    ).toBe(true);
  });
});

describe("splitting into words", () => {
  it("works with and without spaces between words", () => {
    expect(
      splitIntoWords("Launch is on 12 April, launch!"),
    ).toEqual(["launch", "is", "on", "12", "april"]);
    expect(splitIntoWords("लॉन्च अप्रैल में है")).toContain(
      "अप्रैल",
    );
    expect(splitIntoWords("予算は五十万円です")).toContain(
      "予算",
    );
  });

  it("leaves common words out of a search", () => {
    expect(
      findSearchTerms([
        "When is the launch?",
        "launch date",
      ]),
    ).toEqual(["launch", "date"]);
  });

  it("keeps common words when there is nothing else", () => {
    expect(findSearchTerms(["who is it"])).toEqual([
      "who",
      "is",
      "it",
    ]);
  });
});
