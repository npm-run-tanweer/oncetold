/**
 * Every page that anyone can open. The menu, the footer,
 * the sitemap and the pictures for shared links are all
 * made from this list.
 */
export const publicPages = {
  landing: {
    address: "/",
    name: "Home",
    title: "One memory for all your AI assistants",
    description:
      "Tell Claude, ChatGPT, Gemini or Grok about your project once. Oncetold keeps the facts, so the others know them too.",
  },
  howItWorks: {
    address: "/how-it-works",
    name: "How it works",
    title: "How it works",
    description:
      "From the first connection to the hundredth fact: what you do, what your assistants do, and what you see on the website.",
  },
  assistants: {
    address: "/assistants",
    name: "Assistants",
    title: "Connect your assistants",
    description:
      "Step-by-step guides for Claude, ChatGPT, Gemini, Grok, Claude Code and Codex, with what each plan allows.",
  },
  documentation: {
    address: "/docs",
    name: "Docs",
    title: "Documentation",
    description:
      "Connect an assistant, save the first fact, and learn the five ideas behind Oncetold.",
  },
  apiReference: {
    address: "/docs/api-reference",
    name: "API reference",
    title: "API reference",
    description:
      "Every address of Oncetold that a program can call, with its sign-in, limits, answers and errors.",
  },
  commandLine: {
    address: "/docs/cli",
    name: "CLI",
    title: "Command line",
    description:
      "Every command of the Oncetold terminal tool: sign in, read, save, search, link a folder and use it in scripts.",
  },
  connectorReference: {
    address: "/docs/mcp",
    name: "MCP",
    title: "MCP connector",
    description:
      "The five MCP tools that Oncetold offers, what each one takes, and what it answers.",
  },
  status: {
    address: "/status",
    name: "Status",
    title: "Status and uptime",
    description:
      "Whether Oncetold is working right now, and how it did over the last 90 days.",
  },
  trust: {
    address: "/trust",
    name: "Trust",
    title: "Trust and security",
    description:
      "What Oncetold stores, who can read it, how it is protected, and what it can't promise.",
  },
} as const;

export type PublicPageKey = keyof typeof publicPages;

export type PublicPage =
  (typeof publicPages)[PublicPageKey];

/** What the menu shows, in this order. */
export const MENU_PAGES = [
  "howItWorks",
  "assistants",
  "documentation",
  "apiReference",
  "commandLine",
  "connectorReference",
  "status",
  "trust",
] as const satisfies readonly PublicPageKey[];

export type MenuPageKey = (typeof MENU_PAGES)[number];
