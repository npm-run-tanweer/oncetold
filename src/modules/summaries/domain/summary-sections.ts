import { factKinds } from "@/configuration/fact-kinds";
import type {
  Fact,
  FactKind,
} from "@/modules/facts/types/facts.types";

import type { SummarySection } from "../types/summaries.types";

/**
 * The headings of a summary, and what each one holds. The
 * facts about the person are counted on their own, so a
 * project with many preferences can't push them out.
 */
export const SUMMARY_HEADINGS: readonly {
  kind: FactKind;
  heading: string;
  maximumFacts: number;
}[] = [
  {
    kind: "status",
    heading: factKinds.status.heading,
    maximumFacts: 5,
  },
  {
    kind: "decision",
    heading: factKinds.decision.heading,
    maximumFacts: 20,
  },
  {
    kind: "open_item",
    heading: factKinds.open_item.heading,
    maximumFacts: 10,
  },
  {
    kind: "preference",
    heading: factKinds.preference.heading,
    maximumFacts: 10,
  },
  {
    kind: "background",
    heading: factKinds.background.heading,
    maximumFacts: 10,
  },
];

export const MAXIMUM_FACTS_PER_HEADING = Math.max(
  ...SUMMARY_HEADINGS.map(
    (heading) => heading.maximumFacts,
  ),
);

/**
 * Puts current facts under their headings: about the
 * project before about the person, pinned ones first, then
 * the newest. Pinned facts stay past a heading's limit.
 */
export function arrangeFacts(
  facts: Fact[],
): SummarySection[] {
  return SUMMARY_HEADINGS.map(
    ({ kind, heading, maximumFacts }) => {
      const orderedFacts = facts
        .filter((fact) => fact.kind === kind)
        .toSorted(compareFacts);
      const [aboutPerson = [], aboutProject = []] = [
        orderedFacts.filter((fact) => !fact.projectId),
        orderedFacts.filter((fact) => fact.projectId),
      ];
      return {
        kind,
        heading,
        facts: [
          ...keepFirstFacts(aboutProject, maximumFacts),
          ...keepFirstFacts(aboutPerson, maximumFacts),
        ],
      };
    },
  ).filter((section) => section.facts.length > 0);
}

function keepFirstFacts(
  facts: Fact[],
  maximumFacts: number,
): Fact[] {
  const pinnedFacts = facts.filter((fact) => fact.isPinned);
  return facts.slice(
    0,
    Math.max(maximumFacts, pinnedFacts.length),
  );
}

function compareFacts(first: Fact, second: Fact): number {
  return (
    Number(first.projectId === null) -
      Number(second.projectId === null) ||
    Number(second.isPinned) - Number(first.isPinned) ||
    second.createdAt.localeCompare(first.createdAt, "en")
  );
}

/**
 * Leaves out one fact: the oldest unpinned one of the
 * longest section. Pinned facts go only when nothing else
 * is left, because a cut-off text would be worse.
 */
export function leaveOutOneFact(
  sections: SummarySection[],
): SummarySection[] {
  const hasUnpinnedFact = sections.some((section) =>
    section.facts.some((fact) => !fact.isPinned),
  );
  const isRemovable = (fact: Fact) =>
    !fact.isPinned || !hasUnpinnedFact;
  const longestSection = sections
    .filter((section) =>
      section.facts.some((fact) => isRemovable(fact)),
    )
    .toSorted(
      (first, second) =>
        second.facts.length - first.facts.length,
    )[0];
  const oldestFact = longestSection?.facts
    .filter((fact) => isRemovable(fact))
    .toSorted((first, second) =>
      first.createdAt.localeCompare(second.createdAt, "en"),
    )[0];
  return sections
    .map((section) => ({
      ...section,
      facts: section.facts.filter(
        (fact) => fact !== oldestFact,
      ),
    }))
    .filter((section) => section.facts.length > 0);
}
