export type ActivityAction =
  | "read"
  | "searched"
  | "saved"
  | "finished"
  | "created_project";

export type ActivityOutcome =
  "ok" | "refused" | "needs_choice";

export interface ActivityEntry {
  id: string;
  at: string;
  spaceId: string | null;
  projectId: string | null;
  projectName: string | null;
  sourceLabel: string;
  action: ActivityAction;
  itemCount: number;
  outcome: ActivityOutcome;
}

export interface ActivityPage {
  entries: ActivityEntry[];
  /** Ask for entries before this one to read further. */
  nextBeforeId: string | null;
  sourceLabels: string[];
}

export interface DailyActivity {
  /** A date in the person's time zone: 2026-12-25. */
  day: string;
  sourceLabel: string;
  readCount: number;
  savedCount: number;
}
