import type { Generated, Selectable } from "kysely";

import type {
  ActivityAction,
  ActivityOutcome,
} from "../types/activity.types";

export interface ActivityTable {
  id: Generated<string>;
  at: Generated<Date>;
  personId: string;
  spaceId: string | null;
  projectId: string | null;
  sourceLabel: string;
  action: ActivityAction;
  itemCount: Generated<number>;
  outcome: ActivityOutcome;
}

export type ActivityRow = Selectable<ActivityTable>;
