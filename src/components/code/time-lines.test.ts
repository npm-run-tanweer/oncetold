import { expect, test } from "vitest";

import { timeLines, timeWords } from "./time-lines";

test("an answer waits until its command is typed", () => {
  const { timedLines, end } = timeLines([
    { kind: "command", text: "oncetold show" },
    { kind: "answer", text: "Launch is in May." },
  ]);
  const [command, answer] = timedLines;
  expect(answer?.start).toBeGreaterThan(
    (command?.start ?? 0) + (command?.duration ?? 0),
  );
  expect(end).toBeGreaterThan(answer?.start ?? 0);
});

test("words keep their spaces and never start with one", () => {
  const text = `oncetold tell "Launch in May." --kind decision`;
  const words = timeWords({
    kind: "command",
    text,
    start: 100,
    duration: 1000,
  });
  expect(words.map(({ word }) => word).join("")).toBe(text);
  expect(
    words.filter(({ word }) => word.startsWith(" ")),
  ).toEqual([]);
  expect(words[0]?.typedAt).toBe(100);
  expect(words.at(-1)?.typedAt).toBeLessThan(1100);
});
