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
  oncetoldServices?: Services | undefined;
  oncetoldApplication?: Application | undefined;
  oncetoldIndexesReady?: Promise<void> | undefined;
};

if (process.env.NODE_ENV === "development") {
  store.oncetoldApplication = undefined;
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
  const { client, database } = createMongoConnection(
    environment.mongodb.uri,
    environment.mongodb.databaseName,
  );
  store.oncetoldIndexesReady ??= ensureIndexes(
    database,
  ).catch(() => {});
  return {
    environment,
    gateway: new DatabaseGateway(client, database),
    database,
    emailSender: createEmailSender(environment),
  };
}
