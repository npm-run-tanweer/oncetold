import { product } from "@/configuration/product";

import type { AssistantGuide } from "./guide-types";
import {
  APPROVAL_STEP,
  createCommandPaste,
  createInstructionStep,
  createTestStep,
} from "./shared-steps";

export function createClaudeCodeGuide(
  connectorUrl: string,
): AssistantGuide {
  return {
    availability: "On your computer",
    requirement:
      "Claude Code runs on your own computer. If Claude is already connected and you use the same account here, it has this connection too.",
    steps: [
      {
        title: "Add the connection",
        text: "Run this in a terminal.",
        pastes: [
          createCommandPaste(
            `claude mcp add --transport http ${product.serverName} --scope user ${connectorUrl}`,
          ),
        ],
      },
      {
        title: "Sign in",
        text: `Type this in Claude Code, choose ${product.serverName}, and follow it to your browser.`,
        pastes: [createCommandPaste("/mcp")],
      },
      APPROVAL_STEP,
      createInstructionStep(
        "Claude Code",
        "Put this in the file .claude/CLAUDE.md in your home folder.",
      ),
      createTestStep({ title: "Try it in a new session" }),
    ],
  };
}
