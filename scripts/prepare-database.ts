import path from "node:path";

import { Client } from "pg";

import { runMigrations } from "@/database/run-migrations";

import {
  startLocalPostgres,
  type LocalPostgres,
} from "./local-postgres";

/** An address without a port means this one. */
const STANDARD_PORT = 5432;

/**
 * Starts the local Postgres when the settings name a
 * folder for it. Returns null when you use your own server.
 */
export async function startDatabaseIfLocal(): Promise<LocalPostgres | null> {
  const folder = process.env.LOCAL_DATABASE_FOLDER;
  if (!folder) return null;

  const ownerUrl = new URL(
    readSetting("DATABASE_OWNER_URL"),
  );
  const server = await startLocalPostgres({
    folder: path.resolve(folder),
    userName: ownerUrl.username,
    password: decodeURIComponent(ownerUrl.password),
    port: Number(ownerUrl.port || STANDARD_PORT),
  });
  await createDatabaseIfMissing(ownerUrl);
  return server;
}

export async function updateTables(): Promise<void> {
  const appliedNames = await runMigrations({
    ownerConnectionString: readSetting(
      "DATABASE_OWNER_URL",
    ),
    userPasswords: {
      website: readPassword("DATABASE_WEBSITE_URL"),
      connector: readPassword("DATABASE_CONNECTOR_URL"),
      sign_in: readPassword("DATABASE_SIGN_IN_URL"),
    },
  });
  console.log(
    appliedNames.length > 0
      ? `Updated the database: ${appliedNames.join(", ")}`
      : "The database is up to date.",
  );
}

async function createDatabaseIfMissing(
  ownerUrl: URL,
): Promise<void> {
  const databaseName = ownerUrl.pathname.slice(1);
  const client = new Client({
    connectionString: new URL("/postgres", ownerUrl).href,
  });
  await client.connect();
  try {
    const existing = await client.query(
      "select 1 from pg_database where datname = $1",
      [databaseName],
    );
    if (!existing.rowCount) {
      await client.query(
        `create database ${client.escapeIdentifier(databaseName)}`,
      );
    }
  } finally {
    await client.end();
  }
}

function readPassword(settingName: string): string {
  return decodeURIComponent(
    new URL(readSetting(settingName)).password,
  );
}

function readSetting(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `${name} is missing. Run "bun run setup", or see .env.example.`,
    );
  }
  return value;
}
