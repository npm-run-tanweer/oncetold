import { product } from "@/configuration/product";
import type { PublicPageKey } from "@/configuration/public-pages";

export const developersTexts = {
  title: "One address for any app.",
  text: "Oncetold is an MCP server with five tools, and a small web API for scripts. Copy one of these to try it.",
  choiceLabel: "Example",
  copy: "Copy this example",
  answer: "What comes back",
};

export const DEVELOPER_LINKS = [
  "documentation",
  "commandLine",
  "connectorReference",
  "apiReference",
] as const satisfies readonly PublicPageKey[];

export interface CodeExample {
  key: string;
  label: string;
  code: string;
  answer: string;
}

/** The same commands as in the guides. */
export function createCodeExamples(
  connectorUrl: string,
): CodeExample[] {
  const { origin } = new URL(connectorUrl);
  const { serverName, sessionKeyPrefix } = product;
  return [
    {
      key: "claude-code",
      label: "Claude Code",
      code: `# Add it for all your projects\nclaude mcp add --transport http ${serverName} \\\n  --scope user ${connectorUrl}\n\n# Then sign in\nclaude\n/mcp`,
      answer:
        "Your browser opens. You sign in and choose the spaces that Claude Code may open.\n\nFrom then on it has five tools:\nget_context, search_facts, save_facts, close_facts, create_project",
    },
    {
      key: "codex",
      label: "Codex",
      code: `# Your browser opens for the sign-in\ncodex mcp add ${serverName} \\\n  --url ${connectorUrl}`,
      answer:
        "You sign in and choose the spaces that Codex may open.\n\nFrom then on it has five tools:\nget_context, search_facts, save_facts, close_facts, create_project",
    },
    {
      key: "tool",
      label: "MCP call",
      code: `{
  "name": "save_facts",
  "arguments": {
    "project": "Court Booking App",
    "facts": [
      {
        "text": "Launch is on 12 April 2027.",
        "kind": "decision",
        "replaces": ["f_7wm4ce2r"]
      }
    ]
  }
}`,
      answer:
        "1. Saved as f_3hr8wz5t.\n   It replaces f_7wm4ce2r.",
    },
    {
      key: "curl",
      label: "curl",
      code: `# Read one project from a script\ncurl ${origin}/v1/projects/p_8k2m7qda/summary \\\n  -H "Authorization: Bearer ${sessionKeyPrefix}…"`,
      answer:
        "Court Booking App (p_8k2m7qda), in space Work\n\nWhere it stands\n- f_k7m2qd9x Payments work in test mode.\n  (Gemini, 20 Dec 2026)\nDecided\n- f_3hr8wz5t Launch is on 12 April 2027.\n  (Claude, 24 Dec 2026)",
    },
  ];
}
