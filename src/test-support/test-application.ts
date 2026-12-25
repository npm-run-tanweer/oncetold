import type { Environment } from "@/configuration/environment";
import type { EmailMessage } from "@/modules/authentication/types/authentication.types";
import {
  type Application,
  createApplication,
} from "@/server/create-application";

import { TestBrowser } from "./test-browser";
import {
  createTestDatabase,
  type TestDatabase,
} from "./test-database";

const APPLICATION_URL = "http://localhost:3000";

export interface TestApplication {
  application: Application;
  environment: Environment;
  database: TestDatabase;
  emails: EmailMessage[];
  /** A new browser, with nobody signed in. */
  openBrowser: () => TestBrowser;
  close: () => Promise<void>;
}

/** The whole server on a database of its own. */
export async function createTestApplication(
  settings: Partial<Environment> = {},
): Promise<TestApplication> {
  const database = await createTestDatabase();
  const emails: EmailMessage[] = [];
  const environment: Environment = {
    applicationUrl: APPLICATION_URL,
    connectorUrl: `${APPLICATION_URL}/mcp`,
    isOnThisComputer: true,
    authenticationSecret: "only-for-tests-".repeat(4),
    databaseUrls: database.connectionStrings,
    google: null,
    email: null,
    allowedSignUpEmails: [],
    addOn: null,
    ...settings,
  };
  const application = createApplication({
    environment,
    gateway: database.gateway,
    signInPool: database.signInPool,
    emailSender: {
      send: (message) => {
        emails.push(message);
        return Promise.resolve();
      },
    },
  });
  return {
    application,
    environment,
    database,
    emails,
    openBrowser: () =>
      new TestBrowser(application, APPLICATION_URL, emails),
    close: database.close,
  };
}
