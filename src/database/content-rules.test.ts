import {
  afterAll,
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";

import { addSampleContent } from "@/test-support/sample-content";
import { createTestDatabase } from "@/test-support/test-database";

const database = await createTestDatabase();
const run = (statement: string) =>
  database.owner.query(statement);

beforeEach(async () => {
  await run(`delete from auth."user"`);
  await addSampleContent(database.owner);
});
afterAll(() => database.close());

async function countRows(table: string): Promise<number> {
  const result = await run(
    `select count(*)::int as total from content.${table}`,
  );
  return result.rows[0].total;
}

describe("rules the tables enforce themselves", () => {
  it.each([
    [
      "an exact repeat of a current fact",
      "('f_new', 's_work', 'p_app', null, 'decision', 'LAUNCH is on 15 march 2027', 'launch is on 15 march 2027', '{}', 'Test')",
      /unique constraint/,
    ],
    [
      "a fact about both a project and a person",
      "('f_new', 's_work', 'p_app', 'u_ana', 'preference', 'New', 'new', '{}', 'Test')",
      /check constraint/,
    ],
    [
      "a status about a person",
      "('f_new', 's_work', null, 'u_ana', 'status', 'New', 'new', '{}', 'Test')",
      /check constraint/,
    ],
    [
      "a text of 501 characters",
      `('f_new', 's_work', 'p_app', null, 'status', repeat('x', 501), 'new', '{}', 'Test')`,
      /check constraint/,
    ],
  ])("refuse %s", async (_what, values, reason) => {
    await expect(
      run(
        `insert into content.facts (id, space_id, project_id, about_person, kind, body, body_key, words, source_label) values ${values}`,
      ),
    ).rejects.toThrow(reason);
  });

  it("always name the fact that replaced another", async () => {
    await expect(
      run(
        "update content.facts set ended_at = now(), ended_reason = 'replaced' where id = 'f_launch'",
      ),
    ).rejects.toThrow(/check constraint/);
  });

  it("keep one name for one project in a space", async () => {
    await expect(
      run(
        "insert into content.project_names values ('s_work', 'court app', 'COURT APP', 'p_app', false)",
      ),
    ).rejects.toThrow(/duplicate key/);
  });

  it("keep a connection's label short", async () => {
    await expect(
      run(
        "update content.connections set label = repeat('x', 41)",
      ),
    ).rejects.toThrow(/check constraint/);
  });

  it("move a project's facts and names along with it", async () => {
    await run(
      "update content.projects set space_id = 's_home' where id = 'p_app'",
    );

    const moved = await run(`
      select (select space_id from content.facts where id = 'f_launch') as fact,
             (select space_id from content.project_names where project_id = 'p_app') as name
    `);
    expect(moved.rows[0]).toEqual({
      fact: "s_home",
      name: "s_home",
    });
  });

  it("delete a fact together with its earlier versions", async () => {
    await run(`
      insert into content.facts (id, space_id, project_id, kind, body, body_key, words, source_label)
      values ('f_april', 's_work', 'p_app', 'decision', 'Launch is on 12 April 2027', 'launch is on 12 april 2027', '{}', 'ChatGPT');
      update content.facts set ended_at = now(), ended_reason = 'replaced', replaced_by = 'f_april' where id = 'f_launch';
      insert into content.look_alikes (new_id, old_id) values ('f_april', 'f_preference');
      delete from content.facts where id = 'f_april';
    `);

    const left = await run(
      "select id from content.facts where project_id = 'p_app'",
    );
    expect(left.rows).toEqual([]);
    expect(await countRows("look_alikes")).toBe(0);
  });

  it("remove a merged project's old id with the project", async () => {
    await run(`
      insert into content.projects (id, space_id, merged_into) values ('p_old', 's_work', 'p_app');
      delete from content.projects where id = 'p_app';
    `);

    const left = await run(
      "select id from content.projects where id = 'p_old'",
    );
    expect(left.rows).toEqual([]);
  });

  it("remove everything a person owns, and nothing else", async () => {
    await run(`
      insert into content.activity (person_id, space_id, source_label, action, outcome)
      values ('u_ana', 's_home', 'Claude', 'read', 'ok');
      delete from auth."user" where id = 'u_ana';
    `);

    for (const table of [
      "connections",
      "connection_spaces",
      "activity",
    ]) {
      expect(await countRows(table), table).toBe(0);
    }
    for (const table of [
      "spaces",
      "projects",
      "project_names",
      "facts",
    ]) {
      expect(await countRows(table), table).toBe(1);
    }
  });
});
