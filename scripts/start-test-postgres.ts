import { testPostgresSettings } from "@/test-support/test-postgres-settings";

import {
  startLocalPostgres,
  stopLocalPostgres,
} from "./local-postgres";

/**
 * Keeps the test database running between test runs, which
 * makes each run start faster. Pass "stop" to end it.
 */
if (process.argv[2] === "stop") {
  await stopLocalPostgres(testPostgresSettings.folder);
  console.log("The test database has stopped.");
} else {
  await startLocalPostgres(testPostgresSettings);
  console.log(
    `The test database is running on port ${testPostgresSettings.port}. End it with "bun run test:database stop".`,
  );
}
