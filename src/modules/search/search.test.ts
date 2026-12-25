import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
} from "vitest";

import {
  createModules,
  type Modules,
} from "@/server/create-modules";
import {
  addSampleContent,
  ANA,
  CLAUDE,
} from "@/test-support/sample-content";
import {
  createTestDatabase,
  type TestDatabase,
} from "@/test-support/test-database";

import {
  SAMPLE_FACTS,
  SEARCH_QUESTIONS,
} from "./sample-facts";

type Language = keyof typeof SAMPLE_FACTS;

const LANGUAGES = Object.keys(SAMPLE_FACTS) as Language[];
const RESULTS_THAT_COUNT = 5;

let database: TestDatabase;
let modules: Modules;

beforeAll(async () => {
  database = await createTestDatabase();
  modules = createModules(database);
  await addSampleContent(database.owner);
  for (const language of LANGUAGES) {
    const texts = SAMPLE_FACTS[language];
    await modules.projects.projectsService.createProject(
      ANA.personId,
      "s_work",
      { name: language, description: "", nicknames: [] },
      true,
    );
    for (let start = 0; start < texts.length; start += 10) {
      await modules.facts.factSavingService.saveFacts(
        CLAUDE,
        {
          project: language,
          facts: texts
            .slice(start, start + 10)
            .map((text) => ({ text, kind: "background" })),
        },
      );
    }
  }
});

afterAll(() => database.close());

async function search(
  queries: string[],
  options: {
    project?: string;
    space?: string;
    isHistoryIncluded?: boolean;
    offset?: number;
  } = {},
) {
  const outcome =
    await modules.search.searchService.searchFacts(CLAUDE, {
      queries,
      isHistoryIncluded: false,
      offset: 0,
      ...options,
    });
  if (outcome.status !== "found") {
    throw new Error(`Not found: ${outcome.question}`);
  }
  return outcome;
}

describe("search", () => {
  it("finds the right fact for at least 90% of 50 questions", async () => {
    const misses: string[] = [];
    let questionCount = 0;
    for (const language of LANGUAGES) {
      for (const [queries, factNumber] of SEARCH_QUESTIONS[
        language
      ]) {
        questionCount += 1;
        const { facts } = await search(queries, {
          space: "Work",
        });
        const expectedText =
          SAMPLE_FACTS[language][factNumber];
        const isFound = facts
          .slice(0, RESULTS_THAT_COUNT)
          .some((fact) => fact.text === expectedText);
        if (!isFound) misses.push(queries.join(" / "));
      }
    }

    expect(questionCount).toBe(50);
    expect(
      misses.length,
      `Missed: ${misses.join("; ")}`,
    ).toBeLessThanOrEqual(5);
  });

  it("reads a whole project in pages", async () => {
    const { facts, isWholeList, nextOffset } = await search(
      [],
      { project: "english" },
    );

    expect(isWholeList).toBe(true);
    expect(facts).toHaveLength(25);
    expect(nextOffset).toBeNull();
  });

  it("goes on where a page ended", async () => {
    await database.owner.query(
      `insert into content.facts (id, space_id, project_id, kind, body, body_key, words, source_label)
       select 'f_page' || number, 's_work', 'p_app', 'status', 'Fact ' || number, 'fact ' || number, '{fact}', 'Claude'
         from generate_series(1, 60) as number`,
    );
    const firstPage = await search(["fact"], {
      project: "Court App",
    });
    const secondPage = await search(["fact"], {
      project: "Court App",
      offset: firstPage.nextOffset ?? 0,
    });

    expect(firstPage.facts).toHaveLength(20);
    expect(firstPage.totalCount).toBe(60);
    const ids = [
      ...firstPage.facts,
      ...secondPage.facts,
    ].map(({ id }) => id);
    expect(new Set(ids).size).toBe(40);
  });

  it("includes history only when asked", async () => {
    await modules.facts.factsService.finishFacts(CLAUDE, {
      factIds: ["f_launch"],
      reason: "done",
    });
    const current = await search(["15 March"], {
      project: "Court App",
    });
    const everything = await search(["15 March"], {
      project: "Court App",
      isHistoryIncluded: true,
    });

    expect(current.facts.map(({ id }) => id)).not.toContain(
      "f_launch",
    );
    expect(everything.facts[0]).toMatchObject({
      id: "f_launch",
      endedReason: "done",
      endedLabel: "Claude",
    });
  });

  it("says how many facts there are when nothing matches", async () => {
    const outcome = await search(["zeppelin"], {
      project: "hindi",
    });

    expect(outcome).toMatchObject({
      facts: [],
      totalCount: 0,
      currentFactCount: 12,
    });
  });

  it("names the project of a fact, also an archived one", async () => {
    await modules.projects.projectsService.setArchived(
      ANA.personId,
      "p_app",
      true,
    );
    const outcome = await search(["15 march 2027"], {
      space: "Work",
    });
    await modules.projects.projectsService.setArchived(
      ANA.personId,
      "p_app",
      false,
    );
    expect(outcome.projectNames).toMatchObject({
      p_app: "Court App, archived",
    });
  });

  it("treats every character as text", async () => {
    for (const query of ["100%_", "a'b\"c", "\\", "()|&"]) {
      await expect(
        search([query], { project: "english" }),
      ).resolves.toMatchObject({ status: "found" });
    }
  });
});
