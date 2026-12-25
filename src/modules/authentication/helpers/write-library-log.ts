import { writeLog } from "@/server/logging/write-log";

const EMAIL_ADDRESS = /\S+@\S+/g;

/**
 * The library adds whole errors and users to its messages.
 * Only the message itself is written down.
 */
export function writeLibraryLog(
  level: "debug" | "info" | "success" | "warn" | "error",
  message: string,
): void {
  if (level !== "warn" && level !== "error") return;
  writeLog(
    level === "warn" ? "warning" : "error",
    "sign_in_library",
    {
      message: message.replaceAll(EMAIL_ADDRESS, "(email)"),
    },
  );
}
