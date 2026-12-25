import type { AssistantGuide } from "./guide-types";
import {
  APPROVAL_STEP,
  createAddressPaste,
  createInstructionStep,
  createTestStep,
} from "./shared-steps";

export function createChatgptGuide(
  connectorUrl: string,
): AssistantGuide {
  return {
    availability: "Business, Enterprise and Edu plans",
    requirement:
      "ChatGPT only allows this on Business, Enterprise and Edu plans, and you have to set it up on the web.",
    alternative:
      "On a personal plan, use “Copy summary” on a project's page and paste it into a chat. ChatGPT then knows that project for the length of the chat.",
    steps: [
      {
        title: "Add a custom server",
        text: "Open “Plugins”, press the plus button, then “Add custom MCP server”.",
        link: {
          label: "Open ChatGPT",
          address: "https://chatgpt.com",
        },
      },
      {
        title: "Paste our address under “Connection”",
        text: "Give it a name and choose OAuth as the sign-in. Tick “I understand and want to continue”, then press “Create as a plugin”.",
        pastes: [createAddressPaste(connectorUrl)],
      },
      {
        ...APPROVAL_STEP,
        title: "Install it and pick the spaces it may open",
      },
      createInstructionStep(
        "ChatGPT",
        "Open “Settings”, “Personalization”, “Custom instructions”, and paste this under “ChatGPT instructions”.",
      ),
      createTestStep({
        text: "Type @ and pick this plugin first. ChatGPT wants that for every message.",
      }),
    ],
    companyNote:
      "On Business plans, only admins and owners can add a server. On Enterprise and Edu plans, it depends on the permissions you were given.",
  };
}
