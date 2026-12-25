import { Pool, type PoolConfig } from "pg";

import { durations } from "@/configuration/durations";
import { writeLog } from "@/server/logging/write-log";

const MILLISECONDS = 1000;

/**
 * Opens a pool that gives up after a while. A person gets
 * a clear answer then, instead of an assistant that waits.
 */
export function openPool(configuration: PoolConfig): Pool {
  const pool = new Pool({
    connectionTimeoutMillis:
      durations.databaseConnection * MILLISECONDS,
    statement_timeout:
      durations.databaseStatement * MILLISECONDS,
    lock_timeout: durations.databaseLock * MILLISECONDS,
    ...configuration,
  });
  // Without a listener, a connection that breaks while
  // nobody uses it would end the whole program.
  pool.on("error", (error) => {
    writeLog("error", "database_connection_lost", {
      errorName: error.name,
    });
  });
  return pool;
}
