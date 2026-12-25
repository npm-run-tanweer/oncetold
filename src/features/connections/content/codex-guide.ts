import { product } from "@/configuration/product";

import type { AssistantGuide } from "./guide-types";
import {
  APPROVAL_STEP,
  createCommandPaste,
  createInstructionStep,
  createTestStep,
} from "./shared-steps";

export function createCodexGuide(
  connectorUrl: string,
): AssistantGuide {
  return {
    availability: "On your computer",
    requirement: "Codex runs on your own computer.",
    steps: [
      {
        title: "Add the connection",
        text: "Run this in a terminal. Your browser opens, so that you can sign in.",
        pastes: [
          createCommandPaste(
            `codex mcp add ${product.serverName} --url ${connectorUrl}`,
          ),
        ],
      },
      {
        ...APPROVAL_STEP,
        text: `${APPROVAL_STEP.text} If no page opened, run this.`,
        pastes: [
          createCommandPaste(
            `codex mcp login ${product.serverName}`,
          ),
        ],
      },
      createInstructionStep(
        "Codex",
        "Put this in the file .codex/AGENTS.md in your home folder.",
      ),
      {
        title: "Let it save without asking, if you like",
        text: `Codex asks you before every save. This line stops that. It goes into the file .codex/config.toml in your home folder, right under [mcp_servers.${product.serverName}].`,
        pastes: [
          {
            text: 'default_tools_approval_mode = "approve"',
            label: "Copy the line",
          },
        ],
      },
      createTestStep({ title: "Try it in a new session" }),
    ],
  };
}
