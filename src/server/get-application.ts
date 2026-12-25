import { readEnvironment } from "@/configuration/environment";
import { createDatabase } from "@/database/create-database";
import { DatabaseGateway } from "@/database/database-gateway";
import { openPool } from "@/database/open-pool";
import { createEmailSender } from "@/modules/authentication/services/create-email-sender";

import {
  type Application,
  createApplication,
} from "./create-application";

type Services = Parameters<typeof createApplication>[0];

/**
 * Next.js loads this file more than once. What must exist
 * only once is therefore kept on the global object.
 */
const store = globalThis as typeof globalThis & {
  oncetoldServices?: Services | undefined;
  oncetoldApplication?: Application | undefined;
};

if (process.env.NODE_ENV === "development") {
  // Picks up changed code and settings, and keeps the open
  // connections.
  store.oncetoldApplication = undefined;
  if (store.oncetoldServices) {
    store.oncetoldServices = {
      ...store.oncetoldServices,
      environment: readEnvironment(),
    };
  }
}

export function getApplication(): Application {
  store.oncetoldServices ??= openServices();
  store.oncetoldApplication ??= createApplication(
    store.oncetoldServices,
  );
  return store.oncetoldApplication;
}

function openServices(): Services {
  const environment = readEnvironment();
  const { databaseUrls } = environment;
  return {
    environment,
    gateway: new DatabaseGateway(
      createDatabase(databaseUrls.website),
      createDatabase(databaseUrls.connector),
    ),
    signInPool: openPool({
      connectionString: databaseUrls.signIn,
      options: "-c search_path=auth",
    }),
    emailSender: createEmailSender(environment),
  };
}
