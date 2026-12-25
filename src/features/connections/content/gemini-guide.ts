import type { AssistantGuide } from "./guide-types";
import {
  APPROVAL_STEP,
  createAddressPaste,
  createInstructionStep,
  createTestStep,
} from "./shared-steps";

export function createGeminiGuide(
  connectorUrl: string,
): AssistantGuide {
  return {
    availability: "Adults in the US",
    requirement:
      "Google only allows this in the US so far, for people of 18 or over with a personal Google Account. Gemini has to be in English, with “History” switched on.",
    alternative:
      "Not in the US? Use “Copy summary” on a project's page and paste it into a chat. Gemini then knows that project for the length of the chat.",
    steps: [
      {
        title: "Open “Connected Apps” in the settings",
        text: "Do this on the web. If you don't see it there, open “Personal Intelligence” first.",
        link: {
          label: "Open Gemini",
          address: "https://gemini.google.com",
        },
      },
      {
        title: "Paste our address",
        text: "Press “Add a custom app” under “Custom apps”, paste this, press “Next” and follow the screens.",
        pastes: [createAddressPaste(connectorUrl)],
      },
      APPROVAL_STEP,
      createInstructionStep(
        "Gemini",
        "Open “Settings”, “Personal Intelligence”, “Instructions for Gemini”, press “Add +”, paste this and press “Submit”.",
      ),
      createTestStep({
        text: "Type @ and pick this app first. When Gemini saves something, it asks you to confirm each time.",
      }),
    ],
  };
}
