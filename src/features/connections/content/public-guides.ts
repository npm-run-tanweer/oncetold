export const assistantsPageTexts = {
  title: "Pick yours and connect it.",
  text: "One address for all of them. Each company has put the setting somewhere else, so every assistant has its own guide.",
  checkedOn:
    "Read on the companies' help pages on 25 December 2026. They change this often, so look there if a step has moved.",
  withoutConnection: {
    title: "No connection on your plan?",
    text: "You can still carry a project over by hand.",
    steps: [
      {
        title: "Press “Copy summary” on a project",
        text: "You get its current facts as one short text.",
      },
      {
        title: "Paste it into the chat",
        text: "The assistant knows the project for the length of that chat.",
      },
      {
        title: "Bring the news back",
        text: "Ask it to list what you settled, and paste the list under Import. You tick what is worth keeping.",
      },
    ],
  },
  otherApps: {
    title: "Another app?",
    text: "Anything that speaks MCP and can open a sign-in page can connect. Give it this address:",
    copyAddress: "Copy the address",
    reference: "Read the MCP reference",
  },
};

export const publicGuideTexts = {
  onThisComputer: (name: string) =>
    `This copy runs on a computer that ${name} can't reach. The steps work once it runs on a server.`,
  steps: "The steps",
  start: "Create your account",
  startText:
    "You need an account here first. It takes an email address and a six-digit code.",
  others: "Other guides",
};
