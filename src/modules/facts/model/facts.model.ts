import type { Generated, Selectable } from "kysely";

import type {
  FactEndedReason,
  FactKind,
} from "../types/facts.types";

export interface FactsTable {
  id: string;
  spaceId: string;
  projectId: string | null;
  aboutPerson: string | null;
  kind: FactKind;
  body: string;
  bodyKey: string;
  words: string[];
  pinned: Generated<boolean>;
  savedBy: string | null;
  savedVia: string | null;
  sourceLabel: string;
  createdAt: Generated<Date>;
  endedAt: Date | null;
  endedReason: FactEndedReason | null;
  replacedBy: string | null;
  endedBy: string | null;
  endedLabel: string | null;
}

export type FactRow = Selectable<FactsTable>;
