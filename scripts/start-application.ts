import {
  createEnvironmentFile,
  loadEnvironmentFile,
} from "./environment-file";
import {
  startDatabaseIfLocal,
  updateTables,
} from "./prepare-database";
import { runWebsite } from "./run-website";

/**
 * Starts everything the product needs: the settings, the
 * database, its tables and the website. Pass "start" to
 * run the finished build instead of the development one.
 * Only the development one makes up settings. On a server
 * that would hide that they are missing.
 */
const nextCommand =
  process.argv[2] === "start" ? "start" : "dev";

if (
  nextCommand === "dev" &&
  createEnvironmentFile() === "created"
) {
  console.log("Created .env.local with new secrets.");
}
loadEnvironmentFile();

const server = await startDatabaseIfLocal();
try {
  await updateTables();
  process.exitCode = await runWebsite(nextCommand);
} finally {
  await server?.stop();
}
