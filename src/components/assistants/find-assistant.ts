import {
  type AssistantKey,
  assistants,
  OTHER_ASSISTANT_COLOUR,
} from "@/configuration/assistants";

/** Longer names first: "Claude Code" is not "Claude". */
const KEYS_BY_NAME_LENGTH = (
  Object.keys(assistants) as AssistantKey[]
).toSorted(
  (first, second) =>
    assistants[second].name.length -
    assistants[first].name.length,
);

/**
 * Finds the assistant behind a connection's label. People
 * can rename a connection, for example to "Work Claude".
 */
export function findAssistant(
  sourceLabel: string,
): AssistantKey | null {
  const label = sourceLabel.toLowerCase();
  return (
    KEYS_BY_NAME_LENGTH.find((key) =>
      label.includes(assistants[key].name.toLowerCase()),
    ) ?? null
  );
}

export function findSourceColour(
  sourceLabel: string,
): string {
  const key = findAssistant(sourceLabel);
  return key
    ? assistants[key].colour
    : OTHER_ASSISTANT_COLOUR;
}
