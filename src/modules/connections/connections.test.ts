import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";

import { ApplicationError } from "@/common/application-error";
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

import type { ConnectionsService } from "./services/connections.service";
import type { SpaceAccess } from "./types/connections.types";

const WORK_ONLY: SpaceAccess[] = [
  { spaceId: "s_work", level: "read_and_save" },
];

let database: TestDatabase;
let modules: Modules;
let connectionsService: ConnectionsService;

beforeAll(async () => {
  database = await createTestDatabase();
  modules = createModules(database);
  ({ connectionsService } = modules.connections);
});

afterAll(() => database.close());

beforeEach(async () => {
  await removeContent(database.owner);
  await addSampleContent(database.owner);
});

describe("connections", () => {
  it("belong to one person", async () => {
    const connections =
      await connectionsService.listConnections(
        ANA.personId,
      );
    expect(
      connections.map(({ label }) => label).toSorted(),
    ).toEqual(["Claude", "Claude Code", "Grok"]);
    expect(
      await connectionsService.listConnections(
        BEN.personId,
      ),
    ).toEqual([]);
    await expect(
      connectionsService.disconnect(
        BEN.personId,
        "c_claude",
      ),
    ).rejects.toThrow(ApplicationError);
    await expect(
      connectionsService.renameConnection(
        BEN.personId,
        "c_claude",
        "Mine",
      ),
    ).rejects.toThrow(ApplicationError);
  });

  it("lose access from the next request", async () => {
    await connectionsService.changeAccess(
      ANA.personId,
      "c_claude",
      [{ spaceId: "s_home", level: "read" }],
    );
    const overview =
      await modules.summaries.summariesService.readOverview(
        CLAUDE,
        {},
      );
    expect(
      overview.status === "found" &&
        overview.overview.spaces.map(({ id }) => id),
    ).toEqual(["s_home"]);

    await connectionsService.disconnect(
      ANA.personId,
      "c_claude",
    );
    await expect(
      modules.summaries.summariesService.readOverview(
        CLAUDE,
        {},
      ),
    ).rejects.toThrow("no longer connected");
  });

  it("can't open someone else's space", async () => {
    await expect(
      connectionsService.changeAccess(
        ANA.personId,
        "c_claude",
        [{ spaceId: "s_ben", level: "read" }],
      ),
    ).rejects.toThrow("isn't there any more");
  });

  it("isn't kept when the sign-in library refuses", async () => {
    await expect(
      connectionsService.connectAssistant(
        ANA.personId,
        {
          clientId: "app",
          label: "Gemini",
          spaces: WORK_ONLY,
          connectionId: null,
        },
        () => Promise.reject(new Error("refused")),
      ),
    ).rejects.toThrow("refused");
    expect(
      await connectionsService.listConnections(
        ANA.personId,
      ),
    ).toHaveLength(3);
  });

  it("get a number when the name is taken", async () => {
    for (const expectedLabel of ["Claude 2", "Claude 3"]) {
      const connectionId =
        await connectionsService.connectAssistant(
          ANA.personId,
          {
            clientId: "app",
            label: "Claude",
            spaces: WORK_ONLY,
            connectionId: null,
          },
          (id) => Promise.resolve(id),
        );
      const connections =
        await connectionsService.listConnections(
          ANA.personId,
        );
      expect(
        connections.find(({ id }) => id === connectionId)
          ?.label,
      ).toBe(expectedLabel);
    }
  });

  it("keep earlier facts under the old name", async () => {
    await connectionsService.renameConnection(
      ANA.personId,
      "c_claude",
      "Claude at work",
    );
    expect(
      await modules.facts.factsService.listSourceLabels(
        ANA.personId,
      ),
    ).toContain("Claude");
  });
});

describe("add-on keys", () => {
  it("can be used, but never save", async () => {
    const { key, connection } =
      await connectionsService.createSessionKey(
        ANA.personId,
        "Codex",
        ["s_work"],
      );
    expect(key).toMatch(/^otk_[\w-]{43}$/);
    expect(
      await connectionsService.findConnectionIdByKey(key),
    ).toBe(connection.id);
    // Not even after a change on the website.
    await connectionsService.changeAccess(
      ANA.personId,
      connection.id,
      WORK_ONLY,
    );
    const outcome =
      await modules.facts.factSavingService.saveFacts(
        {
          kind: "connection",
          connectionId: connection.id,
        },
        {
          project: "Court App",
          facts: [{ text: "No", kind: "status" }],
        },
      );
    expect(outcome.status).toBe("refused");
  });

  it("are stored only as a hash", async () => {
    const { key } =
      await connectionsService.createSessionKey(
        ANA.personId,
        "Codex",
        ["s_work"],
      );
    const result = await database.owner.query<{
      row: string;
    }>(
      "select row_to_json(connections)::text as row from content.connections",
    );
    expect(
      result.rows.some(({ row }) => row.includes(key)),
    ).toBe(false);
  });

  it("stop working once they are removed", async () => {
    const { key, connection } =
      await connectionsService.createSessionKey(
        ANA.personId,
        "Codex",
        ["s_work"],
      );
    await connectionsService.disconnect(
      ANA.personId,
      connection.id,
    );
    expect(
      await connectionsService.findConnectionIdByKey(key),
    ).toBeNull();
  });
});
