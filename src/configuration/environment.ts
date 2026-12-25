import { z } from "zod";

import { product } from "./product";

/** How people get the terminal tool and its add-on. */
export interface AddOnSource {
  command: string;
  installCommand: string;
  marketplace: string;
}

export type EmailSettings =
  | {
      provider: "brevo";
      apiKey: string;
      fromAddress: string;
    }
  | {
      provider: "smtp";
      serverUrl: string;
      fromAddress: string;
    };

export interface Environment {
  applicationUrl: string;
  connectorUrl: string;
  isOnThisComputer: boolean;
  authenticationSecret: string;
  mongodb: {
    uri: string;
    databaseName: string | undefined;
  };
  google: { clientId: string; clientSecret: string } | null;
  email: EmailSettings | null;
  allowedSignUpEmails: string[];
  addOn: AddOnSource | null;
}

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
  MONGODB_URI: z
    .string()
    .trim()
    .refine(
      (value) =>
        value.startsWith("mongodb://") ||
        value.startsWith("mongodb+srv://"),
      "Must start with mongodb:// or mongodb+srv://",
    ),
  MONGODB_DATABASE: optionalSetting,
  GOOGLE_CLIENT_ID: optionalSetting,
  GOOGLE_CLIENT_SECRET: optionalSetting,
  BREVO_API_KEY: optionalSetting,
  EMAIL_SERVER_URL: optionalSetting,
  EMAIL_FROM_ADDRESS: optionalSetting,
  ALLOWED_SIGN_UP_EMAILS: optionalSetting,
  ADD_ON_PACKAGE: optionalSetting,
  ADD_ON_MARKETPLACE: optionalSetting,
});

type SettingValues = z.infer<typeof environmentSchema>;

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
      "Nobody could sign in. Set BREVO_API_KEY (or EMAIL_SERVER_URL) and EMAIL_FROM_ADDRESS, or GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.",
    );
  }

  return {
    applicationUrl: applicationUrl.origin,
    connectorUrl: `${applicationUrl.origin}${product.connectorPath}`,
    isOnThisComputer,
    authenticationSecret: settings.AUTHENTICATION_SECRET,
    mongodb: {
      uri: settings.MONGODB_URI,
      databaseName: settings.MONGODB_DATABASE ?? undefined,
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
  const fromAddress = settings.EMAIL_FROM_ADDRESS;
  if (!fromAddress) return null;
  if (settings.BREVO_API_KEY) {
    return {
      provider: "brevo",
      apiKey: settings.BREVO_API_KEY,
      fromAddress,
    };
  }
  if (settings.EMAIL_SERVER_URL) {
    return {
      provider: "smtp",
      serverUrl: settings.EMAIL_SERVER_URL,
      fromAddress,
    };
  }
  return null;
}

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
