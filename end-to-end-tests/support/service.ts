const DATABASE_PORT = 54_331;

export const applicationUrl = "http://localhost:3100";

/** A copy with its own port, database and secrets. */
export const serviceSettings = {
  APPLICATION_URL: applicationUrl,
  AUTHENTICATION_SECRET: "only-for-tests-".repeat(4),
  DATABASE_OWNER_URL: createDatabaseUrl("postgres"),
  DATABASE_WEBSITE_URL: createDatabaseUrl("website"),
  DATABASE_CONNECTOR_URL: createDatabaseUrl("connector"),
  DATABASE_SIGN_IN_URL: createDatabaseUrl("sign_in"),
  LOCAL_DATABASE_FOLDER: ".local/end-to-end-postgres",
  GOOGLE_CLIENT_ID: "",
  GOOGLE_CLIENT_SECRET: "",
  EMAIL_SERVER_URL: "",
  EMAIL_FROM_ADDRESS: "",
  ALLOWED_SIGN_UP_EMAILS: "",
  ADD_ON_PACKAGE: "",
  ADD_ON_MARKETPLACE: "",
};

function createDatabaseUrl(databaseUser: string): string {
  return `postgres://${databaseUser}:only-for-tests@localhost:${DATABASE_PORT}/oncetold`;
}
