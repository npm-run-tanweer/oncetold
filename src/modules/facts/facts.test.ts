import {
  afterAll,
  beforeAll,
  beforeEach,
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
  BEN,
  CLAUDE,
  GROK,
  removeContent,
} from "@/test-support/sample-content";
import {
  createTestDatabase,
  type TestDatabase,
} from "@/test-support/test-database";

import type {
  FactToSave,
  SaveFactsOutcome,
  StoredFactResult,
} from "./types/fact-saving.types";

let database: TestDatabase;
let modules: Modules;

beforeAll(async () => {
  database = await createTestDatabase();
  modules = createModules(database);
});

afterAll(() => database.close());

beforeEach(async () => {
  await removeContent(database.database);
  await addSampleContent(database.database);
});

function decision(
  text: string,
  replaces: string[] = [],
): FactToSave {
  return { text, kind: "decision", replaces };
}

async function save(
  facts: FactToSave[],
  identity:
    typeof CLAUDE | typeof ANA | typeof GROK = CLAUDE,
): Promise<SaveFactsOutcome> {
  return modules.facts.factSavingService.saveFacts(
    identity,
    { project: "Court App", facts },
  );
}

function readResult(
  outcome: SaveFactsOutcome,
  index = 0,
): StoredFactResult {
  const result =
    outcome.status === "done"
      ? outcome.results[index]
      : undefined;
  if (!result || result.status === "refused") {
    throw new Error(
      `Not stored: ${JSON.stringify(outcome)}`,
    );
  }
  return result;
}

async function saveOne(
  text: string,
  replaces: string[] = [],
): Promise<StoredFactResult> {
  return readResult(await save([decision(text, replaces)]));
}

/** Every fact of a project: its text and how it ended. */
async function readFacts(
  projectId = "p_app",
): Promise<string[]> {
  const rows = await database.database
    .collection<{
      _id: string;
      body: string;
      endedReason: string | null;
      pinned: boolean;
      createdAt: Date;
    }>("facts")
    .find({ projectId })
    .sort({ createdAt: 1, _id: 1 })
    .toArray();
  return rows.map(
    (row) =>
      `${row.body}${row.endedReason ? ` [${row.endedReason}]` : ""}${row.pinned ? " *" : ""}`,
  );
}

async function readActivity(): Promise<string[]> {
  const rows = await database.database
    .collection<{
      sourceLabel: string;
      action: string;
      outcome: string;
      itemCount: number;
    }>("activity")
    .find()
    .sort({ sequence: 1 })
    .toArray();
  return rows.map(
    (row) =>
      `${row.sourceLabel} ${row.action} ${row.outcome} ${row.itemCount}`,
  );
}

describe("saving facts", () => {
  it("stores a fact with its source", async () => {
    const result = await saveOne(
      " The database is\nMongoDB. ",
    );

    expect(result).toMatchObject({
      status: "saved",
      replacedFactIds: [],
    });
    const doc = await database.database
      .collection("facts")
      .findOne({ _id: result.factId as never });
    expect(doc).toMatchObject({
      body: "The database is MongoDB.",
      savedBy: "u_ana",
      savedVia: "c_claude",
      sourceLabel: "Claude",
    });
    expect(await readActivity()).toEqual([
      "Claude saved ok 1",
    ]);
  });

  it("stores the same fact once", async () => {
    const first = await saveOne("The database is MongoDB");
    const second = await saveOne(
      "the database is mongodb.",
    );

    expect(second).toMatchObject({
      status: "already_known",
      factId: first.factId,
    });
  });

  it("stores it once when two assistants send it at the same moment", async () => {
    const outcomes = await Promise.all(
      Array.from({ length: 6 }, () =>
        saveOne("The database is MongoDB"),
      ),
    );

    const factIds = new Set(
      outcomes.map((outcome) => outcome.factId),
    );
    expect(factIds.size).toBe(1);
    expect(
      outcomes.filter(({ status }) => status === "saved"),
    ).toHaveLength(1);
  });

  it("replaces an older fact and keeps it in history", async () => {
    const result = await saveOne(
      "Launch is on 12 April 2027",
      ["f_launch"],
    );

    expect(result.replacedFactIds).toEqual(["f_launch"]);
    expect(await readFacts()).toEqual([
      "Launch is on 15 March 2027 [replaced]",
      "Launch is on 12 April 2027",
    ]);
  });

  it("can be repeated without changing anything", async () => {
    const first = await saveOne(
      "Launch is on 12 April 2027",
      ["f_launch"],
    );
    const second = await saveOne(
      "Launch is on 12 April 2027",
      ["f_launch"],
    );

    expect(second).toMatchObject({
      status: "already_known",
      factId: first.factId,
      replacedFactIds: ["f_launch"],
      notReplaced: [],
    });
    expect(await readFacts()).toHaveLength(2);
  });

  it("passes on the pin of the fact it replaces", async () => {
    await modules.facts.factsService.setPinned(
      ANA.personId,
      "f_launch",
      true,
    );
    await saveOne("Launch is on 12 April 2027", [
      "f_launch",
    ]);

    expect(await readFacts()).toEqual([
      "Launch is on 15 March 2027 [replaced] *",
      "Launch is on 12 April 2027 *",
    ]);
  });

  it("keeps both when two facts replace the same one", async () => {
    const first = await saveOne("We start in April", [
      "f_launch",
    ]);
    const second = await saveOne("The release is in June", [
      "f_launch",
    ]);

    expect(second.replacedFactIds).toEqual([]);
    expect(second.notReplaced[0]).toContain(first.factId);
    expect(second.similarFacts).toEqual([
      { id: first.factId, text: "We start in April" },
    ]);
    const pairs =
      await modules.facts.lookAlikesService.listOpenPairs(
        ANA.personId,
        "p_app",
      );
    expect(pairs).toMatchObject([
      {
        newerFact: { id: second.factId },
        olderFact: { id: first.factId },
      },
    ]);
  });

  it("says why other facts were not replaced", async () => {
    await modules.facts.factsService.finishFacts(CLAUDE, {
      factIds: ["f_launch"],
      reason: "done",
    });
    const result = await saveOne("Something new", [
      "f_launch",
      "f_trip",
      "f_preference",
      "f_unknown",
    ]);

    expect(result.notReplaced).toEqual([
      "f_launch is already marked as finished.",
      "f_trip wasn't found.",
      "f_preference is about something else, so it stays as it is.",
      "f_unknown wasn't found.",
    ]);
  });

  it("names similar facts, but not those sent together", async () => {
    const outcome = await save([
      decision("Launch is on 12 April 2027"),
      decision("Launch is on 13 April 2027"),
    ]);

    expect(readResult(outcome, 0).similarFacts).toEqual([
      {
        id: "f_launch",
        text: "Launch is on 15 March 2027",
      },
    ]);
    expect(readResult(outcome, 1).similarFacts).toEqual([
      {
        id: "f_launch",
        text: "Launch is on 15 March 2027",
      },
    ]);
  });

  it("refuses one fact and still saves the others", async () => {
    const outcome = await save([
      decision("The admin password is hunter2"),
      decision("x".repeat(501)),
      decision("  "),
      {
        text: "Likes tea",
        kind: "status",
        isAboutPerson: true,
      },
      decision("The database is MongoDB"),
    ]);

    expect(outcome).toMatchObject({
      status: "done",
      results: [
        {
          status: "refused",
          reason: expect.stringContaining("a password"),
        },
        {
          status: "refused",
          reason:
            "The text has 501 characters, and a fact can have up to 500.",
        },
        { status: "refused", reason: "The text is empty." },
        { status: "refused" },
        { status: "saved" },
      ],
    });
    expect(await readActivity()).toEqual([
      "Claude saved ok 1",
    ]);
  });

  it("counts 500 emoji as 500 characters", async () => {
    expect((await saveOne("🎾".repeat(500))).status).toBe(
      "saved",
    );
    expect(
      await save([decision("🎾".repeat(501))]),
    ).toMatchObject({ results: [{ status: "refused" }] });
  });

  it("keeps facts about the person apart", async () => {
    const outcome =
      await modules.facts.factSavingService.saveFacts(
        CLAUDE,
        {
          facts: [
            {
              text: "Prefers tables to long text",
              kind: "preference",
              isAboutPerson: true,
            },
          ],
        },
      );

    const { factId } = readResult(outcome);
    const doc = await database.database
      .collection("facts")
      .findOne({ _id: factId as never });
    expect(doc).toMatchObject({
      spaceId: "s_work",
      projectId: null,
      aboutPerson: "u_ana",
    });
  });

  it("asks when the project isn't clear, and saves nothing", async () => {
    for (const project of ["Court Ap", undefined]) {
      const outcome =
        await modules.facts.factSavingService.saveFacts(
          CLAUDE,
          { project, facts: [decision("Uses MongoDB")] },
        );
      expect(outcome).toMatchObject({
        status: "needs_choice",
        choices: [{ id: "p_app", name: "Court App" }],
      });
    }
    expect(await readFacts()).toHaveLength(1);
    expect(await readActivity()).toEqual([
      "Claude saved needs_choice 0",
      "Claude saved needs_choice 0",
    ]);
  });

  it("asks for a space when several are open", async () => {
    const outcome =
      await modules.facts.factSavingService.saveFacts(ANA, {
        facts: [
          {
            text: "Lives in Pune",
            kind: "background",
            isAboutPerson: true,
          },
        ],
      });

    expect(outcome).toMatchObject({
      status: "needs_choice",
      choices: [{ name: "Personal" }, { name: "Work" }],
    });
  });

  it("refuses a connection that may only read", async () => {
    const outcome = await save(
      [decision("Uses MongoDB")],
      GROK,
    );

    expect(outcome).toMatchObject({
      status: "refused",
      reason: expect.stringContaining("may only read"),
    });
    expect(await readFacts()).toHaveLength(1);
  });

  it("refuses a full space", async () => {
    await database.database
      .collection("facts")
      .insertMany(
        Array.from({ length: 19_998 }, (_, index) => ({
          _id: `f_${index + 1}` as never,
          spaceId: "s_work",
          subjectKey: "project:p_app",
          projectId: "p_app",
          aboutPerson: null,
          kind: "status",
          body: `Fact ${index + 1}`,
          bodyKey: `fact ${index + 1}`,
          words: ["fact"],
          pinned: false,
          savedBy: "u_ana",
          savedVia: "c_claude",
          sourceLabel: "Claude",
          createdAt: new Date(),
          endedAt: null,
          endedReason: null,
          replacedBy: null,
          endedBy: null,
          endedLabel: null,
        })),
      );

    expect(
      await save([decision("The last one")]),
    ).toMatchObject({ status: "refused" });
  });
});

describe("creating a project with facts", () => {
  const request = {
    name: "Tennis Shop",
    description: "Sells rackets online.",
    nicknames: [],
    facts: [
      decision("The shop runs on its own server"),
      {
        text: "Prefers calls in the morning",
        kind: "preference",
        isAboutPerson: true,
      } satisfies FactToSave,
    ],
    isSimilarAllowed: false,
  };

  it("saves both at once, and can be repeated", async () => {
    const { factSavingService } = modules.facts;
    const first = await factSavingService.createProject(
      CLAUDE,
      request,
    );
    const second = await factSavingService.createProject(
      CLAUDE,
      request,
    );

    expect(first).toMatchObject({
      status: "created",
      project: { name: "Tennis Shop", spaceName: "Work" },
      results: [{ status: "saved" }, { status: "saved" }],
    });
    expect(second).toMatchObject({
      status: "already_exists",
      results: [
        { status: "already_known" },
        { status: "already_known" },
      ],
    });
    expect(await readActivity()).toEqual([
      "Claude created_project ok 2",
      "Claude saved ok 0",
    ]);
  });

  it("shows a similar project and saves nothing", async () => {
    const outcome =
      await modules.facts.factSavingService.createProject(
        CLAUDE,
        { ...request, name: "Court App 2" },
      );
    // Another number, so it isn't the same project.
    expect(outcome.status).toBe("created");

    const similar =
      await modules.facts.factSavingService.createProject(
        CLAUDE,
        { ...request, name: "The Court App" },
      );
    expect(similar).toMatchObject({
      status: "similar_exists",
      similarProjects: [{ id: "p_app" }],
      results: [],
    });
  });

  it("refuses a connection that may only read", async () => {
    // There is no point in asking for a space first.
    expect(
      await modules.facts.factSavingService.createProject(
        GROK,
        request,
      ),
    ).toMatchObject({
      status: "refused",
      reason: expect.stringContaining("may only read"),
    });
    expect(
      await modules.facts.factSavingService.createProject(
        GROK,
        { ...request, space: "Work" },
      ),
    ).toMatchObject({ status: "refused" });
  });
});

describe("editing", () => {
  it("keeps the earlier version in history", async () => {
    const { fact } =
      await modules.facts.factsService.editFact(
        ANA.personId,
        "f_launch",
        {
          text: "Launch is on 1 May 2027",
          kind: "decision",
        },
      );

    expect(fact).toMatchObject({
      text: "Launch is on 1 May 2027",
      sourceLabel: "Website",
      earlierVersionCount: 1,
    });
    expect(await readFacts()).toEqual([
      "Launch is on 15 March 2027 [replaced]",
      "Launch is on 1 May 2027",
    ]);
  });

  it("changes capitals and the kind in place", async () => {
    const { fact } =
      await modules.facts.factsService.editFact(
        ANA.personId,
        "f_launch",
        {
          text: "launch is on 15 March 2027.",
          kind: "status",
        },
      );

    expect(fact).toMatchObject({
      id: "f_launch",
      text: "launch is on 15 March 2027.",
      kind: "status",
      earlierVersionCount: 0,
    });
  });

  it("shows the newer text when an assistant was faster", async () => {
    const newer = await saveOne("Launch is in June", [
      "f_launch",
    ]);

    await expect(
      modules.facts.factsService.editFact(
        ANA.personId,
        "f_launch",
        { text: "Launch is in July", kind: "decision" },
      ),
    ).rejects.toMatchObject({
      code: "conflict",
      message: expect.stringContaining("Launch is in June"),
      details: { newerFact: { id: newer.factId } },
    });
    expect(await readFacts()).toHaveLength(2);
  });

  it("changes nothing on a second click", async () => {
    const changes = {
      text: "Launch is in July",
      kind: "decision",
    } as const;
    const outcomes = await Promise.all(
      [1, 2, 3].map(() =>
        modules.facts.factsService.editFact(
          ANA.personId,
          "f_launch",
          changes,
        ),
      ),
    );

    expect(
      new Set(outcomes.map(({ fact }) => fact.id)).size,
    ).toBe(1);
    expect(await readFacts()).toHaveLength(2);
  });

  it("joins a fact that already says the same", async () => {
    const other = await saveOne("Launch is in July");
    const outcome =
      await modules.facts.factsService.editFact(
        ANA.personId,
        "f_launch",
        { text: "Launch is in July", kind: "decision" },
      );

    expect(outcome).toMatchObject({
      wasAlreadyKnown: true,
      fact: { id: other.factId, earlierVersionCount: 1 },
    });
  });

  it("refuses a secret", async () => {
    await expect(
      modules.facts.factsService.editFact(
        ANA.personId,
        "f_launch",
        { text: "The PIN is 4821", kind: "decision" },
      ),
    ).rejects.toMatchObject({ code: "invalid_request" });
  });

  it("gives not found for a fact of someone else", async () => {
    const { factsService, factMovingService } =
      modules.facts;
    const attempts = [
      () =>
        factsService.editFact(BEN.personId, "f_launch", {
          text: "Mine",
          kind: "decision",
        }),
      () =>
        factsService.setPinned(
          BEN.personId,
          "f_launch",
          true,
        ),
      () =>
        factsService.listEarlierVersions(
          BEN.personId,
          "f_launch",
        ),
      () =>
        factMovingService.moveFact(
          BEN.personId,
          "f_launch",
          "p_ben",
        ),
      () =>
        factMovingService.moveFact(
          BEN.personId,
          "f_ben",
          "p_app",
        ),
    ];
    for (const attempt of attempts) {
      await expect(attempt()).rejects.toMatchObject({
        code: "not_found",
      });
    }
  });
});

describe("pinning", () => {
  it("stops at the limit", async () => {
    const results: string[] = [];
    for (let number = 1; number <= 11; number += 1) {
      const { factId } = await saveOne(
        `Rule number ${number} counts`,
      );
      results.push(factId);
    }
    const { factsService } = modules.facts;
    for (const factId of results.slice(0, 10)) {
      await factsService.setPinned(
        ANA.personId,
        factId,
        true,
      );
    }

    await expect(
      factsService.setPinned(
        ANA.personId,
        results[10] ?? "",
        true,
      ),
    ).rejects.toMatchObject({ code: "conflict" });
  });
});

describe("finishing", () => {
  it("moves facts to history and says who did it", async () => {
    const outcome =
      await modules.facts.factsService.finishFacts(CLAUDE, {
        factIds: ["f_launch", "f_launch", "f_trip"],
        reason: "done",
      });

    expect(outcome).toEqual({
      status: "done",
      results: [
        {
          factId: "f_launch",
          status: "finished",
          text: "Launch is on 15 March 2027",
        },
        {
          factId: "f_trip",
          status: "unchanged",
          reason: "This fact isn't there any more.",
        },
      ],
    });
    expect(await readFacts()).toEqual([
      "Launch is on 15 March 2027 [done]",
    ]);
    expect(await readActivity()).toEqual([
      "Claude finished ok 1",
    ]);
  });

  it("refuses facts from two spaces, and read-only access", async () => {
    const { factsService } = modules.facts;
    expect(
      await factsService.finishFacts(ANA, {
        factIds: ["f_launch", "f_trip"],
        reason: "done",
      }),
    ).toMatchObject({ status: "refused" });
    expect(
      await factsService.finishFacts(GROK, {
        factIds: ["f_launch"],
        reason: "done",
      }),
    ).toMatchObject({ status: "refused" });
    expect(await readFacts()).toEqual([
      "Launch is on 15 March 2027",
    ]);
  });
});

describe("undo", () => {
  async function undo(...factIds: string[]) {
    return modules.facts.factHistoryService.undoFacts(
      ANA.personId,
      factIds,
    );
  }

  it("brings back what the fact replaced", async () => {
    const { factId } = await saveOne("Launch is in June", [
      "f_launch",
    ]);

    expect(await undo(factId)).toMatchObject({
      removedFactIds: [factId],
      restoredFacts: [{ id: "f_launch", endedAt: null }],
      skippedFacts: [],
    });
    expect(await readFacts()).toEqual([
      "Launch is on 15 March 2027",
    ]);
  });

  it("changes nothing the second time", async () => {
    const { factId } = await saveOne("Launch is in June", [
      "f_launch",
    ]);
    await undo(factId);

    expect(await undo(factId)).toMatchObject({
      removedFactIds: [],
      skippedFacts: [{ factId }],
    });
    expect(await readFacts()).toHaveLength(1);
  });

  it("goes from newest to oldest", async () => {
    const june = await saveOne("Launch is in June", [
      "f_launch",
    ]);
    const july = await saveOne("Launch is in July", [
      june.factId,
    ]);

    expect(
      await undo(june.factId, july.factId),
    ).toMatchObject({
      removedFactIds: [july.factId, june.factId],
      restoredFacts: [{ id: "f_launch" }],
    });
  });

  it("skips a fact that something newer has replaced", async () => {
    const june = await saveOne("Launch is in June", [
      "f_launch",
    ]);
    await saveOne("Launch is in July", [june.factId]);

    expect(await undo(june.factId)).toMatchObject({
      removedFactIds: [],
      skippedFacts: [
        {
          factId: june.factId,
          reason: "Something newer has replaced it.",
        },
      ],
    });
    expect(await readFacts()).toHaveLength(3);
  });

  it("joins the history of a fact that says the same", async () => {
    const june = await saveOne("Launch is in June", [
      "f_launch",
    ]);
    const march = await saveOne(
      "Launch is on 15 March 2027",
    );
    await undo(june.factId);

    const versions =
      await modules.facts.factsService.listEarlierVersions(
        ANA.personId,
        march.factId,
      );
    expect(versions.map(({ id }) => id)).toEqual([
      "f_launch",
    ]);
  });

  it("keeps an older fact that says the same as the undone one", async () => {
    const june = await saveOne("Launch is in June", [
      "f_launch",
    ]);
    const again = await saveOne(
      "Launch is on 15 March 2027",
    );
    await undo(june.factId);
    expect(await readFacts()).toEqual([
      "Launch is on 15 March 2027 [replaced]",
      "Launch is on 15 March 2027",
    ]);

    expect(await undo(again.factId)).toMatchObject({
      removedFactIds: [again.factId],
      restoredFacts: [{ id: "f_launch", endedAt: null }],
    });
    expect(await readFacts()).toEqual([
      "Launch is on 15 March 2027",
    ]);
  });
});

describe("restoring", () => {
  it("makes a finished fact current again", async () => {
    await modules.facts.factsService.finishFacts(CLAUDE, {
      factIds: ["f_launch"],
      reason: "not_true",
    });
    const outcome =
      await modules.facts.factHistoryService.restoreFacts(
        ANA.personId,
        ["f_launch"],
      );

    expect(outcome.restoredFactIds).toEqual(["f_launch"]);
    expect(await readFacts()).toEqual([
      "Launch is on 15 March 2027",
    ]);
  });

  it("says so when the same text is already current", async () => {
    await modules.facts.factsService.finishFacts(CLAUDE, {
      factIds: ["f_launch"],
      reason: "not_true",
    });
    await saveOne("Launch is on 15 March 2027");

    expect(
      await modules.facts.factHistoryService.restoreFacts(
        ANA.personId,
        ["f_launch"],
      ),
    ).toMatchObject({
      restoredFactIds: [],
      skippedFacts: [
        { reason: "The same text is already current." },
      ],
    });
  });
});

describe("deleting", () => {
  it("shows what will go, then leaves no trace", async () => {
    const june = await saveOne("Launch is in June", [
      "f_launch",
    ]);
    const { factHistoryService } = modules.facts;
    const preview =
      await factHistoryService.previewDeletion(
        ANA.personId,
        [june.factId],
      );
    expect(preview.map(({ text }) => text)).toEqual([
      "Launch is in June",
      "Launch is on 15 March 2027",
    ]);

    const outcome = await factHistoryService.deleteFacts(
      ANA.personId,
      [june.factId],
    );
    expect(outcome.deletedFactIds.toSorted()).toEqual(
      [june.factId, "f_launch"].toSorted(),
    );
    expect(await readFacts()).toEqual([]);
    expect(
      await factHistoryService.deleteFacts(ANA.personId, [
        june.factId,
      ]),
    ).toEqual({ deletedFactIds: [] });
  });

  it("can't touch a fact of someone else", async () => {
    const { factHistoryService } = modules.facts;
    expect(
      await factHistoryService.previewDeletion(
        BEN.personId,
        ["f_launch"],
      ),
    ).toEqual([]);
    expect(
      await factHistoryService.deleteFacts(BEN.personId, [
        "f_launch",
      ]),
    ).toEqual({ deletedFactIds: [] });
    expect(
      await factHistoryService.undoFacts(BEN.personId, [
        "f_launch",
      ]),
    ).toMatchObject({ removedFactIds: [] });
    expect(await readFacts()).toHaveLength(1);
  });
});

describe("moving and merging", () => {
  async function createShop(): Promise<string> {
    const outcome =
      await modules.facts.factSavingService.createProject(
        CLAUDE,
        {
          name: "Tennis Shop",
          description: "",
          nicknames: ["Shop"],
          facts: [decision("The database is MongoDB")],
          isSimilarAllowed: true,
        },
      );
    return outcome.status === "created"
      ? outcome.project.id
      : "";
  }

  it("moves a fact with its earlier versions", async () => {
    const shopId = await createShop();
    const june = await saveOne("Launch is in June", [
      "f_launch",
    ]);
    await modules.facts.factMovingService.moveFact(
      ANA.personId,
      june.factId,
      shopId,
    );

    expect(await readFacts()).toEqual([]);
    expect((await readFacts(shopId)).toSorted()).toEqual([
      "Launch is in June",
      "Launch is on 15 March 2027 [replaced]",
      "The database is MongoDB",
    ]);
  });

  it("keeps one fact and both histories when both say the same", async () => {
    const shopId = await createShop();
    const old = await saveOne("The database is MySQL");
    const same = await saveOne("The database is MongoDB", [
      old.factId,
    ]);
    await modules.facts.factsService.setPinned(
      ANA.personId,
      same.factId,
      true,
    );
    await modules.facts.factMovingService.moveFact(
      ANA.personId,
      same.factId,
      shopId,
    );

    expect(await readFacts(shopId)).toEqual([
      "The database is MongoDB *",
      "The database is MySQL [replaced]",
    ]);
  });

  it("merges two projects without losing a fact", async () => {
    const shopId = await createShop();
    await saveOne("The database is MongoDB");
    const project =
      await modules.facts.factMovingService.mergeProjects(
        ANA.personId,
        shopId,
        "p_app",
      );

    expect(project).toMatchObject({
      name: "Court App",
      nicknames: ["Shop", "Tennis Shop"],
      currentFactCount: 2,
    });
    expect(await readFacts(shopId)).toEqual([]);
  });

  it("doesn't merge projects of two spaces", async () => {
    await expect(
      modules.facts.factMovingService.mergeProjects(
        ANA.personId,
        "p_trip",
        "p_app",
      ),
    ).rejects.toMatchObject({ code: "conflict" });
  });
});

describe("look-alikes", () => {
  async function savePair() {
    const newer = await saveOne(
      "Launch is on 12 April 2027",
    );
    return {
      newerFactId: newer.factId,
      olderFactId: "f_launch",
    };
  }
  const listPairs = () =>
    modules.facts.lookAlikesService.listOpenPairs(
      ANA.personId,
    );

  it("lists a pair until the person keeps both", async () => {
    const pair = await savePair();
    expect(await listPairs()).toHaveLength(1);

    await modules.facts.lookAlikesService.settlePair(
      ANA.personId,
      { ...pair, remainingFactId: null },
    );
    expect(await listPairs()).toEqual([]);
    expect(await readFacts()).toHaveLength(2);
  });

  it("lets one replace the other, also on a second click", async () => {
    const pair = await savePair();
    const settle = () =>
      modules.facts.lookAlikesService.settlePair(
        ANA.personId,
        { ...pair, remainingFactId: pair.olderFactId },
      );
    await settle();
    await settle();

    expect(await listPairs()).toEqual([]);
    expect(await readFacts()).toEqual([
      "Launch is on 15 March 2027",
      "Launch is on 12 April 2027 [replaced]",
    ]);
  });
});
