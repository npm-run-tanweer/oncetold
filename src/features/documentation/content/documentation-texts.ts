import type { MenuPageKey } from "@/configuration/public-pages";

export const documentationTexts = {
  navigation: "Documentation",
  onThisPage: "On this page",
  copyCode: "Copy",
  terminal: "terminal",
  copyCommands: "Copy the commands",
  language: "Language",
  linkTo: (title: string) => `Link to “${title}”`,
  required: "required",
  optional: "optional",
  noParameters: "It takes nothing.",
};

export const DOCUMENTATION_GROUPS: {
  title: string;
  pages: MenuPageKey[];
}[] = [
  {
    title: "Get started",
    pages: ["documentation", "assistants"],
  },
  {
    title: "Reference",
    pages: [
      "commandLine",
      "connectorReference",
      "apiReference",
    ],
  },
  { title: "Service", pages: ["status", "trust"] },
];

export const CARD_TEXTS = {
  assistants: "The clicks for each app, one by one.",
  commandLine:
    "Read and save from your terminal and your scripts.",
  connectorReference:
    "Five tools that any MCP app can use.",
  apiReference: "One project as text, over plain HTTP.",
} satisfies Partial<Record<MenuPageKey, string>>;
