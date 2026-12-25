import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

import { Client } from "pg";

/** The database users the service signs in as. */
export type DatabaseUserName =
  "website" | "connector" | "sign_in";

export type DatabaseUserPasswords = Record<
  DatabaseUserName,
  string
>;

interface MigrationOptions {
  ownerConnectionString: string;
  userPasswords: DatabaseUserPasswords;
  migrationsFolder?: string;
}

const MIGRATION_LOCK_NUMBER = 7_204_511;
const DEFAULT_MIGRATIONS_FOLDER = path.join(
  process.cwd(),
  "database",
  "migrations",
);

/**
 * Applies every migration that hasn't run yet, in order,
 * and returns their names. Safe to run at any time.
 */
export async function runMigrations({
  ownerConnectionString,
  userPasswords,
  migrationsFolder = DEFAULT_MIGRATIONS_FOLDER,
}: MigrationOptions): Promise<string[]> {
  const client = new Client({
    connectionString: ownerConnectionString,
  });
  await client.connect();

  try {
    await client.query("select pg_advisory_lock($1)", [
      MIGRATION_LOCK_NUMBER,
    ]);
    const appliedNames = await applyNewMigrations(
      client,
      migrationsFolder,
    );
    await checkLanguageSupport(client);
    await setUserPasswords(client, userPasswords);
    return appliedNames;
  } finally {
    await client.end();
  }
}

async function applyNewMigrations(
  client: Client,
  migrationsFolder: string,
): Promise<string[]> {
  await client.query(`
    create table if not exists public.applied_migrations (
      name text primary key,
      applied_at timestamptz not null default now()
    )
  `);
  const applied = await client.query<{ name: string }>(
    "select name from public.applied_migrations",
  );
  const alreadyApplied = new Set(
    applied.rows.map((row) => row.name),
  );
  const fileNames = await readdir(migrationsFolder);
  const newNames = fileNames
    .filter(
      (name) =>
        name.endsWith(".sql") && !alreadyApplied.has(name),
    )
    .toSorted((first, second) =>
      first.localeCompare(second, "en"),
    );

  for (const name of newNames) {
    const statements = await readFile(
      path.join(migrationsFolder, name),
      "utf8",
    );
    await applyMigration(client, name, statements);
  }

  return newNames;
}

async function applyMigration(
  client: Client,
  name: string,
  statements: string,
): Promise<void> {
  await client.query("begin");
  try {
    await client.query(statements);
    await client.query(
      "insert into public.applied_migrations (name) values ($1)",
      [name],
    );
    await client.query("commit");
  } catch (error) {
    await client.query("rollback");
    throw new Error(
      `The migration ${name} failed and was rolled back.`,
      { cause: error },
    );
  }
}

/**
 * With the plain "C" language setting, Postgres can't
 * compare words in Hindi or Japanese, and look-alikes
 * would silently stop working for them.
 */
async function checkLanguageSupport(
  client: Client,
): Promise<void> {
  const result = await client.query<{ score: number }>(
    "select similarity('हिन्दी 日本語', 'हिन्दी 日本語') as score",
  );

  if (result.rows[0]?.score !== 1) {
    throw new Error(
      "This database can't compare words in every language. Create it with a UTF-8 locale, for example en_US.UTF-8.",
    );
  }
}

async function setUserPasswords(
  client: Client,
  userPasswords: DatabaseUserPasswords,
): Promise<void> {
  for (const [userName, password] of Object.entries(
    userPasswords,
  )) {
    await client.query(
      `alter role ${client.escapeIdentifier(userName)} with login password ${client.escapeLiteral(password)}`,
    );
  }
}
