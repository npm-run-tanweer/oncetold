/**
 * The assistants we have a colour and a setup guide for.
 * The colour is the only place where the product uses
 * colour: it says which assistant a fact came from.
 */
export const assistants = {
  claude: {
    name: "Claude",
    colour: "var(--assistant-claude)",
  },
  chatgpt: {
    name: "ChatGPT",
    colour: "var(--assistant-chatgpt)",
  },
  gemini: {
    name: "Gemini",
    colour: "var(--assistant-gemini)",
  },
  grok: { name: "Grok", colour: "var(--assistant-grok)" },
  "claude-code": {
    name: "Claude Code",
    colour: "var(--assistant-claude-code)",
  },
  codex: {
    name: "Codex",
    colour: "var(--assistant-codex)",
  },
} as const;

export type AssistantKey = keyof typeof assistants;

export const OTHER_ASSISTANT_COLOUR =
  "var(--assistant-other)";

/** The four assistants that people chat with. */
export const CHAT_ASSISTANTS = [
  "claude",
  "chatgpt",
  "gemini",
  "grok",
] as const satisfies readonly AssistantKey[];

export type ChatAssistantKey =
  (typeof CHAT_ASSISTANTS)[number];
