import { sql } from "kysely";
import {
  afterAll,
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";

import {
  addSampleContent,
  ANA,
  BEN,
  CLAUDE,
  GROK,
} from "@/test-support/sample-content";
import {
  createTestDatabase,
  type TestDatabase,
} from "@/test-support/test-database";

import type { RequestIdentity } from "./request-identity";

const database: TestDatabase = await createTestDatabase();

/** Runs one statement as the person or the connection. */
function run(identity: RequestIdentity, statement: string) {
  return database.gateway.runAs(identity, (transaction) =>
    sql<
      Record<string, unknown>
    >`${sql.raw(statement)}`.execute(transaction),
  );
}

async function listIds(
  identity: RequestIdentity,
  table = "facts",
): Promise<unknown[]> {
  const result = await run(
    identity,
    `select id from content.${table} order by id`,
  );
  return result.rows.map((row) => row.id);
}

function addFact(spaceId: string, projectId: string) {
  return `insert into content.facts (id, space_id, project_id, kind, body, body_key, words, source_label)
          values ('f_new', '${spaceId}', '${projectId}', 'status', 'New', 'new', '{new}', 'Test')`;
}

/** Stage 2 adds one table and changes one function. */
async function shareWorkSpaceWithBen(
  role: "viewer" | "editor",
) {
  await database.owner.query(`
    create table if not exists content.space_members (
      space_id text, person_id text, role text
    );
    create or replace function content.allowed_spaces(saving boolean) returns setof text
    language sql stable security definer set search_path = content, pg_temp as $$
      select s.id from spaces s
       where (s.owner_id = current_person()
              or exists (select 1 from space_members m
                          where m.space_id = s.id and m.person_id = current_person()
                            and (m.role = 'editor' or not saving)))
         and (coalesce(current_setting('app.connection_id', true), '') = ''
              or exists (select 1 from connection_spaces c
                          where c.connection_id = current_setting('app.connection_id', true)
                            and c.space_id = s.id and (c.can_save or not saving)))
    $$;
    truncate content.space_members;
    insert into content.space_members values ('s_work', 'u_ben', '${role}');
  `);
}

const ROW_SECURITY = /row-level security/;
const NO_PERMISSION = /permission denied/;

beforeEach(async () => {
  await database.owner.query(`delete from auth."user"`);
  await addSampleContent(database.owner);
});
afterAll(() => database.close());

describe("what a connection can see", () => {
  it("shows only the spaces it was given", async () => {
    expect(await listIds(CLAUDE, "spaces")).toEqual([
      "s_work",
    ]);
    expect(await listIds(CLAUDE, "projects")).toEqual([
      "p_app",
    ]);
    expect(await listIds(CLAUDE)).toEqual([
      "f_launch",
      "f_preference",
    ]);
  });

  it("shows a connection only itself", async () => {
    expect(await listIds(CLAUDE, "connections")).toEqual([
      "c_claude",
    ]);
  });

  it("shows nothing to a connection that is gone", async () => {
    expect(
      await listIds({
        kind: "connection",
        connectionId: "c_gone",
      }),
    ).toEqual([]);
  });

  it("shows nothing without an identity", async () => {
    expect(
      await listIds({
        kind: "connection",
        connectionId: "",
      }),
    ).toEqual([]);
    expect(
      await listIds({ kind: "person", personId: "" }),
    ).toEqual([]);
  });

  it("ends as soon as the person disconnects it", async () => {
    await run(
      ANA,
      "delete from content.connections where id = 'c_claude'",
    );

    expect(await listIds(CLAUDE)).toEqual([]);
    const fact = await database.owner.query(
      "select source_label from content.facts where id = 'f_launch'",
    );
    expect(fact.rows[0].source_label).toBe("Claude");
  });

  it("gives the time zone but nothing else about the person", async () => {
    const zone = await run(
      CLAUDE,
      "select content.current_time_zone() as zone",
    );
    expect(zone.rows[0]?.zone).toBe("Asia/Kolkata");

    await expect(
      run(CLAUDE, `select email from auth."user"`),
    ).rejects.toThrow(NO_PERMISSION);
  });
});

describe("what a connection can change", () => {
  it("lets an assistant save where the person allowed it", async () => {
    await run(CLAUDE, addFact("s_work", "p_app"));

    expect(await listIds(CLAUDE)).toContain("f_new");
  });

  it("stops an assistant that may only read", async () => {
    await expect(
      run(GROK, addFact("s_work", "p_app")),
    ).rejects.toThrow(ROW_SECURITY);
    await expect(
      run(
        GROK,
        "update content.facts set ended_at = now(), ended_reason = 'done' where id = 'f_launch'",
      ),
    ).rejects.toThrow(ROW_SECURITY);
    await expect(
      run(
        GROK,
        "insert into content.look_alikes (new_id, old_id) values ('f_preference', 'f_launch')",
      ),
    ).rejects.toThrow(ROW_SECURITY);
  });

  it("stops a save into another space", async () => {
    await expect(
      run(CLAUDE, addFact("s_home", "p_trip")),
    ).rejects.toThrow(ROW_SECURITY);
    await expect(
      run(CLAUDE, addFact("s_work", "p_trip")),
    ).rejects.toThrow(/foreign key/);
  });

  it("can't finish a fact in another space", async () => {
    const result = await run(
      CLAUDE,
      "update content.facts set ended_at = now(), ended_reason = 'done' where id = 'f_trip'",
    );

    expect(result.numAffectedRows).toBe(0n);
  });

  it.each([
    [
      "delete a fact",
      "delete from content.facts where id = 'f_launch'",
    ],
    [
      "rewrite a fact",
      "update content.facts set body = 'Changed' where id = 'f_launch'",
    ],
    [
      "move a fact",
      "update content.facts set space_id = 's_home' where id = 'f_launch'",
    ],
    [
      "widen its own access",
      "insert into content.connection_spaces values ('c_claude', 's_home', true)",
    ],
    [
      "run the clean-up",
      "select content.remove_old_records()",
    ],
  ])("can't %s", async (_action, statement) => {
    await expect(run(CLAUDE, statement)).rejects.toThrow(
      NO_PERMISSION,
    );
  });
});

describe("what a person can do", () => {
  it("shows all of their spaces and nobody else's", async () => {
    expect(await listIds(ANA)).toEqual([
      "f_launch",
      "f_preference",
      "f_trip",
    ]);
    expect(await listIds(BEN)).toEqual(["f_ben"]);
  });

  it("lets them add a space and read it back", async () => {
    const result = await run(
      ANA,
      "insert into content.spaces (id, owner_id, name) values ('s_new', 'u_ana', 'Client') returning id",
    );

    expect(result.rows).toEqual([{ id: "s_new" }]);
  });

  it("stops them acting for someone else", async () => {
    await expect(
      run(
        ANA,
        "insert into content.spaces (id, owner_id, name) values ('s_new', 'u_ben', 'Client')",
      ),
    ).rejects.toThrow(ROW_SECURITY);
    await expect(
      run(
        BEN,
        "insert into content.connection_spaces values ('c_claude', 's_ben', true)",
      ),
    ).rejects.toThrow(ROW_SECURITY);
    await expect(
      run(
        ANA,
        "update content.projects set space_id = 's_ben' where id = 'p_app'",
      ),
    ).rejects.toThrow(ROW_SECURITY);
  });

  it("keeps the activity list as it was written", async () => {
    await expect(
      run(ANA, "delete from content.activity"),
    ).rejects.toThrow(NO_PERMISSION);
  });

  it("shows look-alikes only to the owner of both facts", async () => {
    await database.owner.query(
      "insert into content.look_alikes (new_id, old_id) values ('f_preference', 'f_launch')",
    );
    const statement = "select 1 from content.look_alikes";

    expect((await run(ANA, statement)).rows).toHaveLength(
      1,
    );
    expect((await run(BEN, statement)).rows).toEqual([]);
  });
});

describe("add-on keys and the clean-up", () => {
  it("finds the connection that a key belongs to", async () => {
    expect(
      await database.gateway.findConnectionIdByKeyHash(
        Buffer.from([1]),
      ),
    ).toBe("c_key");
    expect(
      await database.gateway.findConnectionIdByKeyHash(
        Buffer.from([2]),
      ),
    ).toBeNull();
  });

  it("removes old activity and unused keys, never an assistant", async () => {
    await database.owner.query(`
      insert into content.activity (at, person_id, source_label, action, outcome) values
        (now() - interval '91 days', 'u_ana', 'Claude', 'read', 'ok'),
        (now() - interval '89 days', 'u_ana', 'Claude', 'read', 'ok');
      update content.connections set created_at = now() - interval '100 days';
    `);

    await database.gateway.removeOldRecords();

    const activity = await database.owner.query(
      "select 1 from content.activity",
    );
    expect(activity.rows).toHaveLength(1);
    expect(await listIds(ANA, "connections")).toEqual([
      "c_claude",
      "c_grok",
    ]);
  });
});

describe("room for teams", () => {
  it("lets a viewer read projects but nothing personal", async () => {
    await shareWorkSpaceWithBen("viewer");

    expect(await listIds(BEN)).toEqual([
      "f_ben",
      "f_launch",
    ]);
    await expect(
      run(BEN, addFact("s_work", "p_app")),
    ).rejects.toThrow(ROW_SECURITY);
    const deletion = await run(
      BEN,
      "delete from content.facts where id = 'f_launch'",
    );
    expect(deletion.numAffectedRows).toBe(0n);
  });

  it("lets an editor save but not take over the space", async () => {
    await shareWorkSpaceWithBen("editor");

    await run(BEN, addFact("s_work", "p_app"));
    await expect(
      run(
        BEN,
        "update content.spaces set name = 'Mine' where id = 's_work'",
      ),
    ).rejects.toThrow(ROW_SECURITY);
    const deletion = await run(
      BEN,
      "delete from content.spaces where id = 's_work'",
    );
    expect(deletion.numAffectedRows).toBe(0n);
  });

  it("cuts off a removed member's assistant at once", async () => {
    await shareWorkSpaceWithBen("viewer");
    await run(
      BEN,
      "insert into content.connections (id, person_id, kind, label) values ('c_ben', 'u_ben', 'assistant', 'Claude')",
    );
    await expect(
      run(
        BEN,
        "insert into content.connection_spaces values ('c_ben', 's_work', true)",
      ),
    ).rejects.toThrow(ROW_SECURITY);
    await run(
      BEN,
      "insert into content.connection_spaces values ('c_ben', 's_work', false)",
    );
    const benAssistant = {
      kind: "connection",
      connectionId: "c_ben",
    } as const;
    expect(await listIds(benAssistant)).toEqual([
      "f_launch",
    ]);

    await database.owner.query(
      "delete from content.space_members",
    );
    expect(await listIds(benAssistant)).toEqual([]);
  });
});
