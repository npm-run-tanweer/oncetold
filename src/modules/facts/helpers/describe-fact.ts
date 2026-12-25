import { formatDate } from "@/common/format-dates";

import type { Fact } from "../types/facts.types";

interface DescriptionOptions {
  timeZone: string;
  hasIdentifiers: boolean;
}

/**
 * One fact as a line of text, with where it comes from:
 * - f_k7m2qd9x Payments work. (Claude, 20 Dec 2026)
 */
export function describeFact(
  fact: Fact,
  { timeZone, hasIdentifiers }: DescriptionOptions,
): string {
  const details = [
    fact.projectId === null ? "about the person" : "",
    fact.sourceLabel,
    formatDate(fact.createdAt, timeZone),
    fact.endedAt
      ? describeEnding(
          fact,
          formatDate(fact.endedAt, timeZone),
          hasIdentifiers,
        )
      : "",
    fact.isPinned && !fact.endedAt ? "pinned" : "",
  ].filter(Boolean);
  const identifier = hasIdentifiers ? `${fact.id} ` : "";
  return `- ${identifier}${endWithFullStop(fact.text)} (${details.join(", ")})`;
}

function describeEnding(
  fact: Fact,
  date: string,
  hasIdentifiers: boolean,
): string {
  switch (fact.endedReason) {
    case "replaced": {
      return hasIdentifiers
        ? `replaced by ${fact.replacedById} on ${date}`
        : `replaced on ${date}`;
    }
    case "not_true": {
      return `no longer true since ${date}`;
    }
    default: {
      return `done on ${date}`;
    }
  }
}

function endWithFullStop(text: string): string {
  return /[\p{L}\p{M}\p{Nd}]$/u.test(text)
    ? `${text}.`
    : text;
}
