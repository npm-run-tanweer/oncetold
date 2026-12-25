import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";

import {
  COLLECTION_NAMES,
  type ActivityDocument,
} from "@/database/collections";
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

async function saveWithClaude(): Promise<void> {
  await modules.facts.factSavingService.saveFacts(CLAUDE, {
    project: "Court App",
    facts: [{ text: "Payments work", kind: "status" }],
  });
}

async function readWithGrok(): Promise<void> {
  await modules.summaries.summariesService.readSummary(
    GROK,
    { project: "Court App" },
  );
}

describe("the activity list", () => {
  it("says who did what, without the text of a fact", async () => {
    await saveWithClaude();
    await readWithGrok();
    const { entries, sourceLabels } =
      await modules.activity.activityService.listActivity(
        ANA.personId,
        {},
      );

    expect(
      entries.map((entry) => [
        entry.sourceLabel,
        entry.action,
        entry.projectName,
        entry.itemCount,
        entry.outcome,
      ]),
    ).toEqual([
      ["Grok", "read", "Court App", 3, "ok"],
      ["Claude", "saved", "Court App", 1, "ok"],
    ]);
    expect(sourceLabels).toEqual(["Claude", "Grok"]);
    expect(JSON.stringify(entries)).not.toContain(
      "Payments",
    );
    expect(
      (
        await modules.activity.activityService.listActivity(
          BEN.personId,
          {},
        )
      ).entries,
    ).toEqual([]);
  });

  it("comes in pages without gaps", async () => {
    await database.database
      .collection<ActivityDocument>(
        COLLECTION_NAMES.activity,
      )
      .insertMany(
        Array.from({ length: 60 }, (_, index) => ({
          _id: String(index + 1),
          sequence: index + 1,
          at: new Date(),
          personId: "u_ana",
          spaceId: null,
          projectId: null,
          sourceLabel: "Claude",
          action: "read" as const,
          itemCount: index + 1,
          outcome: "ok" as const,
        })),
      );
    const { activityService } = modules.activity;
    const firstPage = await activityService.listActivity(
      ANA.personId,
      {},
    );
    expect(firstPage.entries).toHaveLength(50);
    const secondPage = await activityService.listActivity(
      ANA.personId,
      { beforeId: firstPage.nextBeforeId ?? "" },
    );
    expect(
      [...firstPage.entries, ...secondPage.entries].map(
        ({ itemCount }) => itemCount,
      ),
    ).toEqual(
      Array.from({ length: 60 }, (_, index) => 60 - index),
    );
    expect(secondPage.nextBeforeId).toBeNull();
  });

  it("counts days in the person's time zone", async () => {
    const now = new Date();
    const utcMidnight = Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
    );
    await database.database
      .collection<ActivityDocument>(
        COLLECTION_NAMES.activity,
      )
      .insertOne({
        _id: "1",
        sequence: 1,
        personId: "u_ana",
        sourceLabel: "Claude",
        action: "saved",
        itemCount: 3,
        outcome: "ok",
        spaceId: null,
        projectId: null,
        at: new Date(utcMidnight - 4 * 60 * 60 * 1000),
      });
    const [day] =
      await modules.activity.activityService.listDailyActivity(
        ANA.personId,
        7,
      );
    const today = new Date().toISOString().slice(0, 10);
    expect(day).toEqual({
      day: today,
      sourceLabel: "Claude",
      readCount: 0,
      savedCount: 3,
    });
  });
});

describe("a merged project", () => {
  it("keeps its activity and its address", async () => {
    await saveWithClaude();
    const creation =
      await modules.projects.projectsService.createProject(
        ANA.personId,
        "s_work",
        { name: "Tennis", description: "", nicknames: [] },
        true,
      );
    if (creation.status !== "created") {
      throw new Error("Missing");
    }
    const { project } = creation;
    await modules.facts.factMovingService.mergeProjects(
      ANA.personId,
      "p_app",
      project.id,
    );

    const { entries } =
      await modules.activity.activityService.listActivity(
        ANA.personId,
        {},
      );
    expect(entries).toMatchObject([
      { projectId: project.id, projectName: "Tennis" },
    ]);
    expect(
      await modules.projects.projectsService.getProject(
        ANA.personId,
        "p_app",
      ),
    ).toMatchObject({ id: project.id, name: "Tennis" });
  });
});

describe("the setup test", () => {
  it("doesn't count what the person adds on the website", async () => {
    await modules.facts.factSavingService.saveFacts(ANA, {
      project: "p_app",
      facts: [
        { text: "Courts have lights", kind: "status" },
      ],
    });
    await readWithGrok();
    expect(
      await modules.activity.activityService.hasSharedProject(
        ANA.personId,
      ),
    ).toBe(false);
  });

  it("needs a save by one assistant and a read by another", async () => {
    const isDone = () =>
      modules.activity.activityService.hasSharedProject(
        ANA.personId,
      );
    await readWithGrok();
    await saveWithClaude();
    await modules.summaries.summariesService.readSummary(
      CLAUDE,
      { project: "Court App" },
    );
    expect(await isDone()).toBe(false);

    await readWithGrok();
    expect(await isDone()).toBe(true);
  });
});
