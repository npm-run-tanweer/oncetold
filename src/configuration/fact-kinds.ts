import type { FactKind } from "@/modules/facts/types/facts.types";

interface FactKindTexts {
  /** The name of one fact of this kind. */
  name: string;
  /** The heading above facts of this kind. */
  heading: string;
  explanation: string;
}

export const factKinds: Record<FactKind, FactKindTexts> = {
  status: {
    name: "Status",
    heading: "Where it stands",
    explanation: "Where things stand now.",
  },
  decision: {
    name: "Decision",
    heading: "Decided",
    explanation:
      "Something settled, with the reason. Rules, budgets and deadlines too.",
  },
  open_item: {
    name: "Open item",
    heading: "Still open",
    explanation: "Something still to do or decide.",
  },
  preference: {
    name: "Preference",
    heading: "Preferences",
    explanation: "How you like things done.",
  },
  background: {
    name: "Background",
    heading: "Background",
    explanation:
      "What the project is, who is involved, and useful details.",
  },
};
