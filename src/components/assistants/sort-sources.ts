import {
  type AssistantKey,
  assistants,
} from "@/configuration/assistants";

import { findAssistant } from "./find-assistant";

const ASSISTANT_KEYS = Object.keys(
  assistants,
) as AssistantKey[];

/** The same order everywhere: known assistants first. */
export function sortSources(
  sourceLabels: string[],
): string[] {
  return sourceLabels.toSorted(
    (first, second) =>
      findPosition(first) - findPosition(second) ||
      first.localeCompare(second),
  );
}

function findPosition(sourceLabel: string): number {
  const key = findAssistant(sourceLabel);
  return key
    ? ASSISTANT_KEYS.indexOf(key)
    : ASSISTANT_KEYS.length;
}
