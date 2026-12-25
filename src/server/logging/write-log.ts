type LogLevel = "info" | "warning" | "error";

/**
 * One line of JSON for each event. Never pass facts,
 * search wordings, project names, emails, tokens or keys.
 */
export function writeLog(
  level: LogLevel,
  event: string,
  details: Record<string, unknown> = {},
): void {
  process.stdout.write(
    `${JSON.stringify({ at: new Date().toISOString(), level, event, ...details })}\n`,
  );
}
