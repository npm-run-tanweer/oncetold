export const FACT_KINDS = [
  "status",
  "decision",
  "open_item",
  "preference",
  "background",
] as const;

export type FactKind = (typeof FACT_KINDS)[number];

/** A fact about a person is one of these two kinds. */
export const KINDS_ABOUT_PERSON = [
  "background",
  "preference",
] as const satisfies readonly FactKind[];

export const FINISH_REASONS = ["done", "not_true"] as const;

export type FinishReason = (typeof FINISH_REASONS)[number];

export type FactEndedReason = FinishReason | "replaced";

/** A fact as the website and the assistants see it. */
export interface Fact {
  id: string;
  spaceId: string;
  /** Empty when the fact is about the person. */
  projectId: string | null;
  kind: FactKind;
  text: string;
  isPinned: boolean;
  sourceLabel: string;
  createdAt: string;
  endedAt: string | null;
  endedReason: FactEndedReason | null;
  /** The assistant that ended it, or "Website". */
  endedLabel: string | null;
  replacedById: string | null;
  earlierVersionCount: number;
}
