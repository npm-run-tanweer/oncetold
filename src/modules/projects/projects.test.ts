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

async function createProject(
  name: string,
  {
    spaceId = "s_work",
    nicknames = [] as string[],
    isSimilarAllowed = true,
  } = {},
) {
  return modules.projects.projectsService.createProject(
    ANA.personId,
    spaceId,
    { name, description: "", nicknames },
    isSimilarAllowed,
  );
}

async function resolveProject(
  project: string,
  purpose: "read" | "save",
  space?: string,
) {
  return database.gateway.runAs(ANA, (transaction) =>
    modules.projects.projectsService.resolveProject(
      transaction,
      { project, space, purpose },
    ),
  );
}

async function resolveName(
  project: string,
  purpose: "read" | "save",
  space?: string,
): Promise<string> {
  const resolution = await resolveProject(
    project,
    purpose,
    space,
  );
  return resolution.status === "found"
    ? resolution.project.name
    : resolution.status;
}

describe("finding a project", () => {
  it("finds it by its exact name, nickname and id", async () => {
    const creation = await createProject("Website 2026", {
      nicknames: ["Site"],
    });
    const id =
      creation.status === "created"
        ? creation.project.id
        : "";

    expect(
      await resolveName(" website  2026 ", "save"),
    ).toBe("Website 2026");
    expect(await resolveName("SITE", "save")).toBe(
      "Website 2026",
    );
    expect(await resolveName(id, "save")).toBe(
      "Website 2026",
    );
  });

  it("accepts a close name only for reading", async () => {
    const reading = await resolveProject(
      "Court Apps",
      "read",
    );

    expect(reading).toMatchObject({
      status: "found",
      isNearMatch: true,
      project: { id: "p_app" },
    });
    expect(await resolveName("Court Apps", "save")).toBe(
      "needs_choice",
    );
  });

  it("never takes a name with another number", async () => {
    await createProject("Website 2026");

    expect(await resolveName("Website 2025", "read")).toBe(
      "needs_choice",
    );
  });

  it("asks when two spaces use the same name", async () => {
    await createProject("Court App", { spaceId: "s_home" });

    const resolution = await resolveProject(
      "Court App",
      "save",
    );

    expect(resolution).toMatchObject({
      status: "needs_choice",
      choices: [
        { spaceName: expect.any(String) },
        { spaceName: expect.any(String) },
      ],
    });
    expect(
      await resolveName("Court App", "save", "Personal"),
    ).toBe("Court App");
  });

  it("finds an archived project only by its exact name", async () => {
    await modules.projects.projectsService.setArchived(
      ANA.personId,
      "p_app",
      true,
    );

    expect(await resolveName("Court App", "read")).toBe(
      "Court App",
    );
    expect(await resolveName("Court Apps", "read")).toBe(
      "needs_choice",
    );
  });

  it("follows the id of a project that was merged", async () => {
    const creation = await createProject("Tennis");
    const tennis =
      creation.status === "created"
        ? creation.project.id
        : "";
    await modules.facts.factMovingService.mergeProjects(
      ANA.personId,
      tennis,
      "p_app",
    );

    expect(await resolveName(tennis, "save")).toBe(
      "Court App",
    );
    expect(await resolveName("Tennis", "save")).toBe(
      "Court App",
    );
  });

  it("shows a connection only its own spaces", async () => {
    const resolution = await database.gateway.runAs(
      CLAUDE,
      (transaction) =>
        modules.projects.projectsService.resolveProject(
          transaction,
          { project: "Trip", purpose: "read" },
        ),
    );

    expect(resolution.status).toBe("needs_choice");
    expect(JSON.stringify(resolution)).not.toContain(
      "p_trip",
    );
  });
});

describe("creating a project", () => {
  it("returns the one with the same name", async () => {
    expect(
      await createProject(" court   APP"),
    ).toMatchObject({
      status: "already_exists",
      project: { id: "p_app" },
    });
  });

  it("shows a similar one first", async () => {
    const creation = await createProject(
      "Court App Mobile",
      { isSimilarAllowed: false },
    );

    expect(creation).toMatchObject({
      status: "similar_exists",
      similarProjects: [{ id: "p_app" }],
    });
    expect(
      await createProject("Court App Mobile"),
    ).toMatchObject({ status: "created" });
  });

  it("shows an archived one that is similar", async () => {
    await createProject("Garden Shed");
    const { projectsService } = modules.projects;
    const shed = await resolveProject(
      "Garden Shed",
      "read",
    );
    if (shed.status !== "found") throw new Error("Missing");
    await projectsService.setArchived(
      ANA.personId,
      shed.project.id,
      true,
    );
    expect(
      await createProject("Garden Sheds", {
        isSimilarAllowed: false,
      }),
    ).toMatchObject({
      status: "similar_exists",
      similarProjects: [{ id: shed.project.id }],
    });
    expect(await resolveName("Garden Sheds", "read")).toBe(
      "needs_choice",
    );
  });

  it("refuses a secret in a name", async () => {
    await expect(
      createProject("Password is hunter2"),
    ).rejects.toMatchObject({ code: "invalid_request" });
  });

  it("gives not found for a space of someone else", async () => {
    await expect(
      modules.projects.projectsService.createProject(
        BEN.personId,
        "s_work",
        { name: "Hello", description: "", nicknames: [] },
        true,
      ),
    ).rejects.toMatchObject({ code: "not_found" });
  });
});

describe("changing a project", () => {
  it("renames it and replaces the nicknames", async () => {
    const project =
      await modules.projects.projectsService.updateProject(
        ANA.personId,
        "p_app",
        {
          name: "Court Booking App",
          description: "  Booking courts\nin Pune. ",
          nicknames: ["Court app", "court  APP", "Tennis"],
        },
      );

    expect(project).toMatchObject({
      name: "Court Booking App",
      description: "Booking courts in Pune.",
      nicknames: ["Court app", "Tennis"],
    });
  });

  it("refuses a name that another project has", async () => {
    await createProject("Tennis", { nicknames: ["Club"] });

    await expect(
      modules.projects.projectsService.updateProject(
        ANA.personId,
        "p_app",
        {
          name: "Court App",
          description: "",
          nicknames: ["club"],
        },
      ),
    ).rejects.toMatchObject({
      code: "conflict",
      message: expect.stringContaining("“Tennis”"),
    });
  });

  it("moves with its names, facts and old ids", async () => {
    await modules.projects.projectsService.moveProject(
      ANA.personId,
      "p_app",
      "s_home",
    );

    const rows = await database.database
      .collection<{ spaceId: string }>("facts")
      .find({ projectId: "p_app" })
      .toArray();
    expect(rows.map((r) => r.spaceId)).toEqual(["s_home"]);
    expect(
      await resolveName("Court App", "read", "Personal"),
    ).toBe("Court App");
  });

  it("doesn't move onto a name that is taken", async () => {
    await createProject("Court App", { spaceId: "s_home" });

    await expect(
      modules.projects.projectsService.moveProject(
        ANA.personId,
        "p_app",
        "s_home",
      ),
    ).rejects.toMatchObject({ code: "conflict" });
  });

  it("gives not found for a project of someone else", async () => {
    const { projectsService } = modules.projects;

    await expect(
      projectsService.getProject(BEN.personId, "p_app"),
    ).rejects.toMatchObject({ code: "not_found" });
    await expect(
      projectsService.deleteProject(BEN.personId, "p_app"),
    ).rejects.toMatchObject({ code: "not_found" });
    await expect(
      projectsService.moveProject(
        BEN.personId,
        "p_app",
        "s_ben",
      ),
    ).rejects.toMatchObject({ code: "not_found" });
  });
});

describe("spaces", () => {
  it("creates, renames and deletes them", async () => {
    const { spacesService } = modules.spaces;
    const space = await spacesService.createSpace(
      ANA.personId,
      "  Client   A ",
    );
    expect(space.name).toBe("Client A");

    await spacesService.renameSpace(
      ANA.personId,
      space.id,
      "Client B",
    );
    await spacesService.deleteSpace(ANA.personId, space.id);

    const spaces = await spacesService.listSpaces(
      ANA.personId,
    );
    expect(
      spaces.map(({ name }) => name).toSorted(),
    ).toEqual(["Personal", "Work"]);
  });

  it("refuses a name that is taken, in any capitals", async () => {
    await expect(
      modules.spaces.spacesService.createSpace(
        ANA.personId,
        "WORK",
      ),
    ).rejects.toMatchObject({ code: "conflict" });
  });

  it("gives not found for a space of someone else", async () => {
    await expect(
      modules.spaces.spacesService.deleteSpace(
        BEN.personId,
        "s_work",
      ),
    ).rejects.toMatchObject({ code: "not_found" });
    await expect(
      modules.spaces.spacesService.renameSpace(
        BEN.personId,
        "s_work",
        "Mine",
      ),
    ).rejects.toMatchObject({ code: "not_found" });
  });

  it("stops at the limit", async () => {
    const { spacesService } = modules.spaces;
    for (let number = 1; number <= 18; number += 1) {
      await spacesService.createSpace(
        ANA.personId,
        `Client ${number}`,
      );
    }

    await expect(
      spacesService.createSpace(ANA.personId, "One more"),
    ).rejects.toMatchObject({ code: "conflict" });
  });
});
