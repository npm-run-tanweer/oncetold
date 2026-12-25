import {
  createEnvironmentFile,
  loadEnvironmentFile,
} from "./environment-file";
import { updateTables } from "./prepare-database";
import { runWebsite } from "./run-website";

const nextCommand =
  process.argv[2] === "start" ? "start" : "dev";

if (
  nextCommand === "dev" &&
  createEnvironmentFile() === "created"
) {
  console.log("Created .env.local with new secrets.");
}
loadEnvironmentFile();

await updateTables();
process.exitCode = await runWebsite(nextCommand);
