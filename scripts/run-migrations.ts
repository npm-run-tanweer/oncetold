import { loadEnvironmentFile } from "./environment-file";
import { updateTables } from "./prepare-database";

loadEnvironmentFile();
await updateTables();
console.log("MongoDB indexes are up to date.");
