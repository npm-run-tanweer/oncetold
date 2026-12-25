import type { AssistantKey } from "@/configuration/assistants";

import { createChatgptGuide } from "./chatgpt-guide";
import { createClaudeCodeGuide } from "./claude-code-guide";
import { createClaudeGuide } from "./claude-guide";
import { createCodexGuide } from "./codex-guide";
import { createGeminiGuide } from "./gemini-guide";
import { createGrokGuide } from "./grok-guide";
import type { AssistantGuide } from "./guide-types";

const GUIDE_CREATORS: Record<
  AssistantKey,
  (connectorUrl: string) => AssistantGuide
> = {
  claude: createClaudeGuide,
  chatgpt: createChatgptGuide,
  gemini: createGeminiGuide,
  grok: createGrokGuide,
  "claude-code": createClaudeCodeGuide,
  codex: createCodexGuide,
};

export function createGuide(
  assistantKey: AssistantKey,
  connectorUrl: string,
): AssistantGuide {
  return GUIDE_CREATORS[assistantKey](connectorUrl);
}
