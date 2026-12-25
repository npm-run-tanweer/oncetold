import { stopLocalPostgres } from "../../scripts/local-postgres";
import { serviceSettings } from "./service";

/**
 * Playwright ends the service by force, so nobody would be
 * left to stop its database.
 */
export default async function stopDatabase(): Promise<void> {
  await stopLocalPostgres(
    serviceSettings.LOCAL_DATABASE_FOLDER,
  );
}
