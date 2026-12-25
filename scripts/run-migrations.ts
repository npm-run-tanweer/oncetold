import { loadEnvironmentFile } from "./environment-file";
import {
  startDatabaseIfLocal,
  updateTables,
} from "./prepare-database";

loadEnvironmentFile();
const server = await startDatabaseIfLocal();
try {
  await updateTables();
} finally {
  await server?.stop();
}
