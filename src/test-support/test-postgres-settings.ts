import path from "node:path";

/** The throwaway Postgres that only the tests use. */
export const testPostgresSettings = {
  folder: path.join(
    process.cwd(),
    ".local",
    "test-postgres",
  ),
  userName: "postgres",
  password: "only-for-tests",
  port: 54_330,
  serverSettings: [
    "fsync=off",
    "synchronous_commit=off",
    "full_page_writes=off",
    "shared_buffers=48MB",
    "max_connections=80",
  ],
};

export const testUserPasswords = {
  website: "website-for-tests",
  connector: "connector-for-tests",
  sign_in: "sign-in-for-tests",
};

export function createTestConnectionString(
  databaseName: string,
  userName: string = testPostgresSettings.userName,
  password: string = testPostgresSettings.password,
): string {
  return `postgres://${userName}:${password}@localhost:${testPostgresSettings.port}/${databaseName}`;
}
