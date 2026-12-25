import type {
  FactEndedReason,
  FactKind,
} from "../types/facts.types";

export interface FactRow {
  id: string;
  spaceId: string;
  projectId: string | null;
  aboutPerson: string | null;
  kind: FactKind;
  body: string;
  bodyKey: string;
  words: string[];
  pinned: boolean;
  savedBy: string | null;
  savedVia: string | null;
  sourceLabel: string;
  createdAt: Date;
  endedAt: Date | null;
  endedReason: FactEndedReason | null;
  replacedBy: string | null;
  endedBy: string | null;
  endedLabel: string | null;
}
