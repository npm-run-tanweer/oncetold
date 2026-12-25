import { beforeEach, expect, it, vi } from "vitest";

import { factsRequests } from "@/features/facts/requests/facts.requests";

import { saveLines } from "./save-lines";

const save = vi.spyOn(factsRequests, "save");

const LINES = Array.from({ length: 25 }, (_, id) => ({
  id,
  text: `Line ${id}`,
  kind: "background" as const,
  isTicked: true,
}));

beforeEach(() => {
  save.mockReset();
});

it("says why for every line that is left", async () => {
  save.mockResolvedValueOnce({
    status: "done",
    project: null,
    results: LINES.slice(0, 10).map(({ id }) => ({
      status: "saved",
      factId: `f_${id}`,
      replacedFactIds: [],
      notReplaced: [],
      similarFacts: [],
    })),
  });
  save.mockRejectedValueOnce(
    new Error("We can't reach the server."),
  );
  const { savedIds, problems } = await saveLines(
    LINES,
    { projectId: "p_app" },
    "ChatGPT",
  );
  expect(savedIds.size).toBe(10);
  expect(problems.size).toBe(15);
  expect(problems.get(24)).toBe(
    "We can't reach the server.",
  );
});
