import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

import { Client } from "pg";
import type { TestProject } from "vitest/node";

import { runMigrations } from "@/database/run-migrations";

import { startLocalPostgres } from "../../scripts/local-postgres";
import {
  createTestConnectionString,
  testPostgresSettings,
  testUserPasswords,
} from "./test-postgres-settings";

declare module "vitest" {
  export interface ProvidedContext {
    templateDatabaseName: string;
  }
}

const TEMPLATE_PREFIX = "template_";
const TEST_PREFIX = "test_";

/**
 * Prepares one database with all tables. Every test file
 * then gets its own quick copy of it.
 */
export default async function prepareTestDatabase(
  project: TestProject,
): Promise<() => Promise<void>> {
  const server = await startLocalPostgres(
    testPostgresSettings,
  );

  const templateDatabaseName = `${TEMPLATE_PREFIX}${await fingerprintMigrations()}`;
  await withOwnerClient(async (client) => {
    await dropOutdatedDatabases(
      client,
      templateDatabaseName,
    );
    await createTemplateIfMissing(
      client,
      templateDatabaseName,
    );
  });
  project.provide(
    "templateDatabaseName",
    templateDatabaseName,
  );

  return server.stop;
}

async function withOwnerClient<Result>(
  work: (client: Client) => Promise<Result>,
): Promise<Result> {
  const client = new Client({
    connectionString:
      createTestConnectionString("postgres"),
  });
  await client.connect();
  try {
    return await work(client);
  } finally {
    await client.end();
  }
}

async function fingerprintMigrations(): Promise<string> {
  const folder = path.join(
    process.cwd(),
    "database",
    "migrations",
  );
  const hash = createHash("sha256");
  const names = await readdir(folder);
  const sortedNames = names.toSorted((first, second) =>
    first.localeCompare(second, "en"),
  );
  for (const name of sortedNames) {
    hash.update(name);
    hash.update(await readFile(path.join(folder, name)));
  }
  return hash.digest("hex").slice(0, 16);
}

async function dropOutdatedDatabases(
  client: Client,
  currentTemplateName: string,
): Promise<void> {
  const databases = await client.query<{ name: string }>(
    `select datname as name from pg_database
      where (datname like $1 or datname like $2)
        and datname <> $3 and not datistemplate`,
    [
      `${TEMPLATE_PREFIX}%`,
      `${TEST_PREFIX}%`,
      currentTemplateName,
    ],
  );
  for (const { name } of databases.rows) {
    await client.query(
      `drop database if exists ${client.escapeIdentifier(name)} with (force)`,
    );
  }
}

async function createTemplateIfMissing(
  client: Client,
  templateDatabaseName: string,
): Promise<void> {
  const existing = await client.query(
    "select 1 from pg_database where datname = $1",
    [templateDatabaseName],
  );
  if (existing.rowCount) return;

  await client.query(
    `create database ${client.escapeIdentifier(templateDatabaseName)}`,
  );
  try {
    await runMigrations({
      ownerConnectionString: createTestConnectionString(
        templateDatabaseName,
      ),
      userPasswords: testUserPasswords,
    });
  } catch (error) {
    await client.query(
      `drop database ${client.escapeIdentifier(templateDatabaseName)} with (force)`,
    );
    throw error;
  }
}
