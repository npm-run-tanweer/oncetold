import { expect, test } from "vitest";

import { type CodeLanguage, splitCode } from "./split-code";

function findKinds(
  code: string,
  language?: CodeLanguage,
): string[] {
  return splitCode(code, language)
    .filter(({ kind }) => kind !== "plain")
    .map(({ kind, text }) => `${kind}: ${text}`);
}

test("nothing of the code is lost or changed", () => {
  const code = `curl https://example.com/a#b \\\n -H "One: $KEY" # why\noncetold done f_3hr8wz5t`;
  const parts = splitCode(code);
  expect(parts.map(({ text }) => text).join("")).toBe(code);
});

test("a command has its name, flags and quoted text", () => {
  expect(
    findKinds(
      `oncetold tell "We launch in May" --kind decision`,
    ),
  ).toEqual([
    "command: oncetold",
    `text: "We launch in May"`,
    "flag: --kind",
  ]);
  expect(
    findKinds("npx oncetold link p_8k2m7qda # once"),
  ).toEqual([
    "command: npx",
    "id: p_8k2m7qda",
    "comment: # once",
  ]);
});

test("JSON has keys, texts and numbers", () => {
  expect(
    findKinds(`{ "facts": ["f_t6ya8k3m"], "limit": 5 }`),
  ).toEqual([
    `key: "facts"`,
    `text: "f_t6ya8k3m"`,
    `key: "limit"`,
    "number: 5",
  ]);
});

test("programs have words, texts and notes", () => {
  expect(
    findKinds(
      'const answer = await fetch("https://a.example"); // now',
      "script",
    ),
  ).toEqual([
    "command: const",
    "command: await",
    'text: "https://a.example"',
    "comment: // now",
  ]);
});

test("answers only have ids", () => {
  expect(
    findKinds("Saved as f_3hr8wz5t. It's done."),
  ).toEqual(["id: f_3hr8wz5t"]);
});
