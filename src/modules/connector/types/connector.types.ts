/** How a tool call ended, for the log. */
export type ToolOutcome =
  "ok" | "refused" | "needs_choice" | "error";

/** Every tool answers with plain text. */
export interface ToolAnswer {
  outcome: ToolOutcome;
  text: string;
}

/** Who is calling, after the access check. */
export interface ConnectorCaller {
  connectionId: string;
  requestId: string;
}
