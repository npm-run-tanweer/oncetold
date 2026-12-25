import { product } from "@/configuration/product";

import type { GuideStep } from "./guide-types";

const TEST_QUESTION = "What do you know about my projects?";

export function createAddressPaste(connectorUrl: string) {
  return { text: connectorUrl, label: "Copy the address" };
}

export function createCommandPaste(command: string) {
  return { text: command, label: "Copy the command" };
}

/** Our own page opens, whichever assistant asks. */
export const APPROVAL_STEP: GuideStep = {
  title: "Pick the spaces it may open",
  text: "A page of ours opens for this. You can change your choice at any time.",
};

/** Without this, an assistant rarely looks by itself. */
export function createInstructionStep(
  assistantName: string,
  place: string,
): GuideStep {
  return {
    title: `Tell ${assistantName} when to look here`,
    text: `${place} It then checks by itself when you mention a project.`,
    pastes: [
      {
        text: product.assistantSettingsLine,
        label: "Copy the text",
        isProse: true,
      },
    ],
  };
}

export function createTestStep({
  title = "Try it in a new chat",
  ...step
}: Partial<GuideStep> = {}): GuideStep {
  return {
    ...step,
    title,
    pastes: [
      {
        text: TEST_QUESTION,
        label: "Copy the question",
        isProse: true,
      },
    ],
  };
}
