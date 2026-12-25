import { durations } from "@/configuration/durations";

import { getApplication } from "./get-application";
import { writeLog } from "./logging/write-log";

/** Removes old records now, and then once a day. */
export function startDailyCleanUp(): void {
  void cleanUp();
  setInterval(
    () => void cleanUp(),
    durations.oneDay * 1000,
  ).unref();
}

async function cleanUp(): Promise<void> {
  try {
    await getApplication().removeOldRecords();
    writeLog("info", "clean_up_finished");
  } catch (error) {
    writeLog("error", "clean_up_failed", {
      errorName:
        error instanceof Error ? error.name : "unknown",
    });
  }
}
