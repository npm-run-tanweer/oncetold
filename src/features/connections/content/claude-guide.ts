import type { AssistantGuide } from "./guide-types";
import {
  APPROVAL_STEP,
  createAddressPaste,
  createInstructionStep,
  createTestStep,
} from "./shared-steps";

export function createClaudeGuide(
  connectorUrl: string,
): AssistantGuide {
  return {
    availability: "Every plan",
    requirement:
      "This works on every plan. The free plan allows one custom connector.",
    steps: [
      {
        title: "Add a custom connector",
        text: "Press “+ Add”, then “Add custom connector”.",
        link: {
          label: "Open Claude's connectors",
          address: "https://claude.ai/customize/connectors",
        },
      },
      {
        title: "Paste our address",
        text: "Press “Continue”, choose “OAuth” under “Sign-in method”, and press “Add”. If you then see “Connect”, press that too.",
        pastes: [createAddressPaste(connectorUrl)],
      },
      APPROVAL_STEP,
      createInstructionStep(
        "Claude",
        "Press your initials, then “Settings”, “Your Claude”, and paste this under “Instructions”.",
      ),
      createTestStep({
        text: "Press “+”, then “Connectors”, and check that this one is switched on.",
      }),
    ],
    companyNote:
      "On Team and Enterprise plans, an owner adds the connector first: “Organization settings”, “Connectors”, “Add”, “Custom”, “Web”, then our address. After that, everyone presses “Connect” in their own connectors.",
  };
}
