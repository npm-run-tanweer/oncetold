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

/**
 * Writes the settings for this computer, with a fresh
 * random signing secret. An existing file is never changed.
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
      "MONGODB_URI=mongodb://127.0.0.1:27017/oncetold",
      "MONGODB_DATABASE=",
      "GOOGLE_CLIENT_ID=",
      "GOOGLE_CLIENT_SECRET=",
      "BREVO_API_KEY=",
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
