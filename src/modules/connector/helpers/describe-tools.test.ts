import { describe, expect, it } from "vitest";

import { limits } from "@/configuration/limits";

import { TOOL_TEXTS } from "../domain/tool-texts";
import { describeTools } from "./describe-tools";

describe("the tools on the reference page", () => {
  it("lists every tool that assistants see", () => {
    expect(describeTools().map(({ name }) => name)).toEqual(
      Object.keys(TOOL_TEXTS),
    );
  });

  it("says what a fact consists of", () => {
    const saving = describeTools().find(
      ({ name }) => name === "save_facts",
    );
    const facts = saving?.parameters.find(
      ({ name }) => name === "facts",
    );
    expect(facts).toMatchObject({
      isRequired: true,
      type: `list of up to ${limits.factsPerSave} facts`,
    });
    expect(
      facts?.parts?.map(({ name, isRequired }) => [
        name,
        isRequired,
      ]),
    ).toEqual([
      ["text", true],
      ["kind", true],
      ["about_person", false],
      ["replaces", false],
    ]);
  });
});
