import { z } from "zod";

import { product } from "./product";

/** How people get the terminal tool and its add-on. */
export interface AddOnSource {
  /** Runs the tool without installing it. */
  command: string;
  /** Installs it, so that its short name works. */
  installCommand: string;
  /** Where Claude Code finds the add-on. */
  marketplace: string;
}

export interface Environment {
  /** Where people open the website, without a final slash. */
  applicationUrl: string;
  /** The address that assistants connect to. */
  connectorUrl: string;
  isOnThisComputer: boolean;
  authenticationSecret: string;
  databaseUrls: {
    website: string;
    connector: string;
    signIn: string;
  };
  google: { clientId: string; clientSecret: string } | null;
  email: { serverUrl: string; fromAddress: string } | null;
  /** Empty when everyone may sign up. */
  allowedSignUpEmails: string[];
  /** Null as long as the add-on isn't published. */
  addOn: AddOnSource | null;
}

/** What the pages show about this copy of the service. */
export type ServiceDetails = Pick<
  Environment,
  "connectorUrl" | "isOnThisComputer" | "addOn"
>;

const LOCAL_HOST_NAMES = new Set([
  "localhost",
  "127.0.0.1",
]);
const SHORTEST_SECRET = 32;

const optionalSetting = z
  .string()
  .trim()
  .default("")
  .transform((value) => (value === "" ? null : value));

const environmentSchema = z.object({
  APPLICATION_URL: z.url(),
  AUTHENTICATION_SECRET: z.string().min(SHORTEST_SECRET),
  DATABASE_WEBSITE_URL: z.url(),
  DATABASE_CONNECTOR_URL: z.url(),
  DATABASE_SIGN_IN_URL: z.url(),
  GOOGLE_CLIENT_ID: optionalSetting,
  GOOGLE_CLIENT_SECRET: optionalSetting,
  EMAIL_SERVER_URL: optionalSetting,
  EMAIL_FROM_ADDRESS: optionalSetting,
  ALLOWED_SIGN_UP_EMAILS: optionalSetting,
  ADD_ON_PACKAGE: optionalSetting,
  ADD_ON_MARKETPLACE: optionalSetting,
});

type SettingValues = z.infer<typeof environmentSchema>;

/**
 * Checks the settings once, when the service starts, so
 * that a missing one is reported by name straight away.
 */
export function readEnvironment(
  source: Record<string, string | undefined> = process.env,
): Environment {
  const result = environmentSchema.safeParse(source);
  if (!result.success) {
    const names = result.error.issues.map((issue) =>
      issue.path.join("."),
    );
    throw new Error(
      `These settings are missing or not valid: ${names.join(", ")}. Run "bun run setup" to create them for your own computer, or see .env.example.`,
    );
  }

  const settings = result.data;
  const applicationUrl = new URL(settings.APPLICATION_URL);
  const isOnThisComputer = LOCAL_HOST_NAMES.has(
    applicationUrl.hostname,
  );
  if (
    !isOnThisComputer &&
    applicationUrl.protocol !== "https:"
  ) {
    throw new Error(
      "APPLICATION_URL has to start with https://. Without it, others could read along when people sign in.",
    );
  }

  const google = readGoogleSettings(settings);
  const email = readEmailSettings(settings);
  if (!isOnThisComputer && !google && !email) {
    throw new Error(
      "Nobody could sign in. Set EMAIL_SERVER_URL and EMAIL_FROM_ADDRESS, or GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.",
    );
  }

  return {
    applicationUrl: applicationUrl.origin,
    connectorUrl: `${applicationUrl.origin}${product.connectorPath}`,
    isOnThisComputer,
    authenticationSecret: settings.AUTHENTICATION_SECRET,
    databaseUrls: {
      website: settings.DATABASE_WEBSITE_URL,
      connector: settings.DATABASE_CONNECTOR_URL,
      signIn: settings.DATABASE_SIGN_IN_URL,
    },
    google,
    email,
    allowedSignUpEmails: readAllowedEmails(settings),
    addOn: readAddOnSource(settings, isOnThisComputer),
  };
}

function readGoogleSettings(
  settings: SettingValues,
): Environment["google"] {
  const clientId = settings.GOOGLE_CLIENT_ID;
  const clientSecret = settings.GOOGLE_CLIENT_SECRET;
  return clientId && clientSecret
    ? { clientId, clientSecret }
    : null;
}

function readEmailSettings(
  settings: SettingValues,
): Environment["email"] {
  const serverUrl = settings.EMAIL_SERVER_URL;
  const fromAddress = settings.EMAIL_FROM_ADDRESS;
  return serverUrl && fromAddress
    ? { serverUrl, fromAddress }
    : null;
}

/**
 * An unpublished package is never named on a public address,
 * because a stranger could publish something under that
 * name. On your own computer, the guides show the names
 * that are planned, so they read as they will for everyone.
 */
function readAddOnSource(
  settings: SettingValues,
  isOnThisComputer: boolean,
): Environment["addOn"] {
  const packageName =
    settings.ADD_ON_PACKAGE ??
    (isOnThisComputer ? product.toolPackage : null);
  const marketplace =
    settings.ADD_ON_MARKETPLACE ??
    (isOnThisComputer ? product.toolMarketplace : null);
  if (!packageName || !marketplace) return null;
  return {
    command: `npx ${packageName}`,
    installCommand: `npm install --global ${packageName}`,
    marketplace,
  };
}

function readAllowedEmails(
  settings: SettingValues,
): string[] {
  return (settings.ALLOWED_SIGN_UP_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}
