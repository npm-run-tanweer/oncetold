import { randomUUID } from "node:crypto";

import { Client, Pool } from "pg";
import { inject } from "vitest";

import { createDatabase } from "@/database/create-database";
import { DatabaseGateway } from "@/database/database-gateway";

import {
  createTestConnectionString,
  testUserPasswords,
} from "./test-postgres-settings";

export interface TestDatabase {
  /** Not limited by access rules. For setup and checks. */
  owner: Pool;
  gateway: DatabaseGateway;
  signInPool: Pool;
  connectionStrings: {
    website: string;
    connector: string;
    signIn: string;
  };
  close: () => Promise<void>;
}

/** Copies the prepared database for one test file. */
export async function createTestDatabase(): Promise<TestDatabase> {
  const name = `test_${randomUUID().replaceAll("-", "")}`;
  const administrator = new Client({
    connectionString:
      createTestConnectionString("postgres"),
  });
  await administrator.connect();
  await administrator.query(
    `create database ${name} template ${inject("templateDatabaseName")} strategy file_copy`,
  );

  const connectionStrings = {
    website: createTestConnectionString(
      name,
      "website",
      testUserPasswords.website,
    ),
    connector: createTestConnectionString(
      name,
      "connector",
      testUserPasswords.connector,
    ),
    signIn: createTestConnectionString(
      name,
      "sign_in",
      testUserPasswords.sign_in,
    ),
  };
  const owner = new Pool({
    connectionString: createTestConnectionString(name),
    max: 4,
  });
  const gateway = new DatabaseGateway(
    createDatabase(connectionStrings.website),
    createDatabase(connectionStrings.connector),
  );

  const signInPool = new Pool({
    connectionString: connectionStrings.signIn,
    options: "-c search_path=auth",
    max: 4,
  });

  return {
    owner,
    gateway,
    signInPool,
    connectionStrings,
    close: async () => {
      await gateway.close();
      await signInPool.end();
      await owner.end();
      await administrator.query(
        `drop database ${name} with (force)`,
      );
      await administrator.end();
    },
  };
}
