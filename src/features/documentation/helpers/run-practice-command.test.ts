import { describe, expect, it } from "vitest";

import {
  PRACTICE_FACTS,
  runPracticeCommand,
} from "./run-practice-command";

const NEW_ID = "f_22222222";
const run = (line: string, facts = PRACTICE_FACTS) =>
  runPracticeCommand(facts, line, NEW_ID);

describe("the practice terminal", () => {
  it("saves a fact that is found and shown afterwards", () => {
    const { facts, answer } = run(
      'oncetold tell "The app is called Smash." --kind decision',
    );

    expect(answer).toBe(`Saved as ${NEW_ID}.`);
    expect(run("find smash", facts).answer).toContain(
      `- ${NEW_ID} The app is called Smash.`,
    );
    expect(run("show", facts).answer).toMatch(
      /Decided\n- f_2{8} The app is called Smash\./,
    );
  });

  it("puts a new fact in the place of an old one", () => {
    const { facts, answer } = run(
      "tell --replaces f_9yj8kx4u Launch is in May.",
    );

    expect(answer).toBe(
      `Saved as ${NEW_ID}. It replaces f_9yj8kx4u.`,
    );
    expect(facts).toHaveLength(PRACTICE_FACTS.length);
    expect(run("find April", facts).answer).toBe(
      "Nothing matches in the project Court Booking App.",
    );
  });

  it("finishes a fact", () => {
    const { facts, answer } = run("done f_wpq5tncv");

    expect(answer).toBe(
      'f_wpq5tncv is finished: "Choose a provider for refunds."',
    );
    expect(run("show", facts).answer).not.toContain(
      "Still open",
    );
  });

  it("changes nothing when something is wrong", () => {
    for (const line of [
      "tell",
      "tell The admin password is hunter2",
      "tell Something --kind idea",
      "tell Payments work in test mode.",
      "done",
      "done f_33333333",
      "login",
      "dance",
      "",
    ]) {
      const result = run(line);
      expect(result.facts, line).toBe(PRACTICE_FACTS);
      expect(result.answer, line).not.toMatch(/^Saved/);
    }
  });
});
