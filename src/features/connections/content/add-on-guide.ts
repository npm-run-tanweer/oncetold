import type { AssistantKey } from "@/configuration/assistants";
import type { AddOnSource } from "@/configuration/environment";
import { product } from "@/configuration/product";

import type { GuideStep } from "./guide-types";
import { createCommandPaste } from "./shared-steps";

export const addOnTexts = {
  title: "Start with the facts already loaded",
  text: "A small add-on puts a project's summary into every session that you start in a folder linked to it. It needs Node.js 20 or later.",
} as const;

const PLUGIN_NAME = `${product.serverName}@${product.serverName}`;

const KEY_STEP: GuideStep = {
  title: "Make a key for it",
  text: "The key can only read summaries, and only in the spaces you pick.",
  hasKeyForm: true,
};

const LINK_STEP: GuideStep = {
  title: "Link a folder",
  text: "Open one of your projects on this website, choose “Link a folder” in its menu, and run the command in that project's folder.",
};

/** Null for assistants that have no add-on. */
export function createAddOnSteps(
  assistantKey: AssistantKey,
  { command, marketplace }: AddOnSource,
): GuideStep[] | null {
  switch (assistantKey) {
    case "claude-code": {
      return [
        {
          title: "Install the add-on",
          text: "Run both commands in a terminal.",
          pastes: [
            createCommandPaste(
              `claude plugin marketplace add ${marketplace}`,
            ),
            createCommandPaste(
              `claude plugin install ${PLUGIN_NAME}`,
            ),
          ],
        },
        KEY_STEP,
        {
          title: "Give it the key",
          text: "Run this in Claude Code and paste the key.",
          pastes: [
            createCommandPaste(
              `/plugin configure ${PLUGIN_NAME}`,
            ),
          ],
        },
        LINK_STEP,
      ];
    }
    case "codex": {
      return [
        KEY_STEP,
        {
          title: "Set up Codex",
          text: "Run this in a terminal and paste the key when it asks.",
          pastes: [createCommandPaste(`${command} codex`)],
        },
        {
          title: "Trust it once",
          text: "Codex runs nothing new without your word. Type this in Codex and trust the new hook.",
          pastes: [createCommandPaste("/hooks")],
        },
        LINK_STEP,
      ];
    }
    default: {
      return null;
    }
  }
}
