import { randomBytes } from "node:crypto";
import {
  existsSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { parseEnv } from "node:util";

const ENVIRONMENT_FILE = path.join(
  process.cwd(),
  ".env.local",
);
const LOCAL_DATABASE_PORT = 54_329;
const LOCAL_DATABASE_NAME = "oncetold";

/**
 * Writes the settings for this computer, with new random
 * secrets. An existing file is never changed.
 */
export function createEnvironmentFile():
  "created" | "already_there" {
  if (existsSync(ENVIRONMENT_FILE)) {
    return "already_there";
  }

  writeFileSync(
    ENVIRONMENT_FILE,
    [
      "# Made by bun run setup. .env.example explains each one.",
      "APPLICATION_URL=http://localhost:3000",
      `AUTHENTICATION_SECRET=${createSecret()}`,
      `DATABASE_OWNER_URL=${createDatabaseUrl("postgres")}`,
      `DATABASE_WEBSITE_URL=${createDatabaseUrl("website")}`,
      `DATABASE_CONNECTOR_URL=${createDatabaseUrl("connector")}`,
      `DATABASE_SIGN_IN_URL=${createDatabaseUrl("sign_in")}`,
      "LOCAL_DATABASE_FOLDER=.local/postgres",
      "GOOGLE_CLIENT_ID=",
      "GOOGLE_CLIENT_SECRET=",
      "EMAIL_SERVER_URL=",
      "EMAIL_FROM_ADDRESS=",
      "ALLOWED_SIGN_UP_EMAILS=",
      "ADD_ON_PACKAGE=",
      "ADD_ON_MARKETPLACE=",
      "",
    ].join("\n"),
    { mode: 0o600 },
  );
  return "created";
}

/**
 * What is already set wins over the file. Older versions of
 * Bun don't have process.loadEnvFile.
 */
export function loadEnvironmentFile(): void {
  if (!existsSync(ENVIRONMENT_FILE)) return;
  const settings = parseEnv(
    readFileSync(ENVIRONMENT_FILE, "utf8"),
  );
  for (const [name, value] of Object.entries(settings)) {
    process.env[name] ??= value;
  }
}

function createSecret(): string {
  return randomBytes(32).toString("base64url");
}

function createDatabaseUrl(databaseUser: string): string {
  return `postgres://${databaseUser}:${createSecret()}@localhost:${LOCAL_DATABASE_PORT}/${LOCAL_DATABASE_NAME}`;
}
