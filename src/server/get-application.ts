import type { Db, MongoClient } from "mongodb";

import { readEnvironment } from "@/configuration/environment";
import { createMongoConnection } from "@/database/create-database";
import { DatabaseGateway } from "@/database/database-gateway";
import { ensureIndexes } from "@/database/ensure-indexes";
import { createEmailSender } from "@/modules/authentication/services/create-email-sender";

import {
  type Application,
  createApplication,
} from "./create-application";

type Services = Parameters<typeof createApplication>[0];

const store = globalThis as typeof globalThis & {
  oncetoldClient?: MongoClient | undefined;
  oncetoldServices?: Services | undefined;
  oncetoldServicesKey?: string | undefined;
  oncetoldApplication?: Application | undefined;
  oncetoldIndexesReady?: Promise<void> | undefined;
};

if (process.env.NODE_ENV === "development") {
  store.oncetoldApplication = undefined;
}

export function getApplication(): Application {
  const isDevelopment =
    process.env.NODE_ENV === "development";
  const servicesKey = isDevelopment
    ? readServicesKey()
    : undefined;
  let services = store.oncetoldServices;
  const isStale =
    !services?.database ||
    (isDevelopment &&
      store.oncetoldServicesKey !== servicesKey);

  if (isStale || !services) {
    const previousClient = store.oncetoldClient;
    store.oncetoldClient = undefined;
    store.oncetoldIndexesReady = undefined;
    store.oncetoldApplication = undefined;
    void previousClient?.close().catch(() => {});
    services = openServices();
    store.oncetoldServices = services;
    store.oncetoldServicesKey = servicesKey;
  }

  store.oncetoldApplication ??= createApplication(services);
  return store.oncetoldApplication;
}

function readServicesKey(): string {
  return [
    process.env.APPLICATION_URL,
    process.env.AUTHENTICATION_SECRET,
    process.env.MONGODB_URI,
    process.env.MONGODB_DATABASE,
    process.env.BREVO_API_KEY,
    process.env.EMAIL_SERVER_URL,
    process.env.EMAIL_FROM_ADDRESS,
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.ALLOWED_SIGN_UP_EMAILS,
    process.env.ADD_ON_PACKAGE,
    process.env.ADD_ON_MARKETPLACE,
  ].join("\0");
}

function openServices(): Services {
  const environment = readEnvironment();
  const { client, database } = createMongoConnection(
    environment.mongodb.uri,
    environment.mongodb.databaseName,
  );
  // The MongoDB driver closes the topology permanently if the
  // initial connect fails (e.g. transient TLS or Atlas startup).
  // Drop the cached client so the next request reconnects cleanly.
  client.on("topologyClosed", () => {
    if (store.oncetoldClient !== client) return;
    store.oncetoldClient = undefined;
    store.oncetoldServices = undefined;
    store.oncetoldIndexesReady = undefined;
    store.oncetoldApplication = undefined;
  });
  store.oncetoldClient = client;
  store.oncetoldIndexesReady ??= prepareIndexes(database);
  return {
    environment,
    gateway: new DatabaseGateway(client, database),
    database,
    emailSender: createEmailSender(environment),
  };
}

async function prepareIndexes(database: Db): Promise<void> {
  try {
    await ensureIndexes(database);
  } catch {
    // Retried on restart or next stale-service reload.
  }
}
