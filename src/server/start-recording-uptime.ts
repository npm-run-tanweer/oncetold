import { durations } from "@/configuration/durations";

import { getApplication } from "./get-application";
import { writeLog } from "./logging/write-log";

/**
 * Writes down every minute in which the service is up.
 * It tries more than once a minute, because a timer is
 * never exact and would skip one now and then.
 */
export function startRecordingUptime(): void {
  let wasWorking = true;
  const record = async (): Promise<void> => {
    try {
      await getApplication().recordUptime();
      if (!wasWorking) writeLog("info", "service_is_back");
      wasWorking = true;
    } catch (error) {
      if (wasWorking) {
        writeLog("error", "uptime_not_recorded", {
          errorName:
            error instanceof Error ? error.name : "unknown",
        });
      }
      wasWorking = false;
    }
  };
  void record();
  setInterval(
    () => void record(),
    durations.uptimeCheck * 1000,
  ).unref();
}
