import type {
  ActivityAction,
  ActivityOutcome,
} from "../types/activity.types";

export interface ActivityRow {
  id: string;
  at: Date;
  personId: string;
  spaceId: string | null;
  projectId: string | null;
  sourceLabel: string;
  action: ActivityAction;
  itemCount: number;
  outcome: ActivityOutcome;
}
