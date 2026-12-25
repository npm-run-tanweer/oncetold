/** Next.js calls this once when the server starts. */
export async function register(): Promise<void> {
  if (
    process.env.NEXT_RUNTIME !== "nodejs" ||
    process.env.NEXT_PHASE === "phase-production-build" ||
    Boolean(process.env.VERCEL)
  ) {
    return;
  }
  const { startDailyCleanUp } =
    await import("./server/start-daily-clean-up");
  const { startRecordingUptime } =
    await import("./server/start-recording-uptime");
  startDailyCleanUp();
  startRecordingUptime();
}
