import type { AssistantGuide } from "./guide-types";
import {
  APPROVAL_STEP,
  createAddressPaste,
  createInstructionStep,
  createTestStep,
} from "./shared-steps";

export function createGrokGuide(
  connectorUrl: string,
): AssistantGuide {
  return {
    availability: "Everyone",
    requirement: "This works for everyone who uses Grok.",
    steps: [
      {
        title: "Add a custom connector",
        text: "Press “New Connector”, then “Custom”.",
        link: {
          label: "Open Grok's connectors",
          address: "https://grok.com/connectors",
        },
      },
      {
        title: "Paste our address and sign in",
        pastes: [createAddressPaste(connectorUrl)],
      },
      APPROVAL_STEP,
      createInstructionStep(
        "Grok",
        "Paste this into Grok's own instructions if you have that setting, or at the start of a chat.",
      ),
      createTestStep(),
    ],
    companyNote:
      "On Business and Enterprise plans, an admin of the team adds the connector first.",
  };
}
