import {
  CamelCasePlugin,
  Kysely,
  PostgresDialect,
} from "kysely";

import type { DatabaseSchema } from "./database-schema";
import { openPool } from "./open-pool";

/** Opens a pool of connections to our own tables. */
export function createDatabase(
  connectionString: string,
): Kysely<DatabaseSchema> {
  return new Kysely<DatabaseSchema>({
    dialect: new PostgresDialect({
      pool: openPool({ connectionString }),
    }),
    plugins: [new CamelCasePlugin()],
  }).withSchema("content");
}
