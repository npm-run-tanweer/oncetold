import { findAssistant } from "@/components/assistants/find-assistant";
import type { AssistantKey } from "@/configuration/assistants";
import type { Connection } from "@/modules/connections/types/connections.types";

/**
 * The connection of one assistant. It goes by the label,
 * so one that was renamed to "Work" isn't found.
 */
export function findConnection(
  connections: Connection[],
  assistantKey: AssistantKey,
): Connection | undefined {
  return connections.find(
    ({ kind, label }) =>
      kind === "assistant" &&
      findAssistant(label) === assistantKey,
  );
}
