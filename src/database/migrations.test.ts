import { afterAll, describe, expect, it } from "vitest";

import { createTestDatabase } from "@/test-support/test-database";

const database = await createTestDatabase();
afterAll(() => database.close());

describe("the migrations", () => {
  it("turn on row security for every table with content", async () => {
    const unprotected = await database.owner.query(`
      select relname from pg_class
       where relnamespace = 'content'::regnamespace
         and relkind = 'r' and not relrowsecurity
    `);

    expect(unprotected.rows).toEqual([]);
  });

  it("let both database users in", async () => {
    expect(await database.gateway.isReachable()).toBe(true);
  });
});
