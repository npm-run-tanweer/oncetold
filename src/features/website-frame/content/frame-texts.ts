import { websitePages } from "@/configuration/website-pages";

export const callsToAction = {
  createAccount: {
    label: "Create your account",
    shortLabel: "Get started",
    address: `${websitePages.signIn}?intent=start`,
  },
  signIn: {
    label: "Sign in",
    address: websitePages.signIn,
  },
  openDashboard: {
    label: "Open dashboard",
    shortLabel: "Dashboard",
    address: websitePages.home,
  },
} as const;

export const frameTexts = {
  openMenu: "Open the menu",
  closeMenu: "Close the menu",
  menuTitle: "Menu",
  menuNavigation: "All pages",
  mainNavigation: "Main pages",
  skipToContent: "Skip to the content",
  nextPage: "Next",
  footerNavigation: "Footer",
  footerColumns: {
    product: "Product",
    developers: "Developers",
    guides: "Setup guides",
  },
  independence:
    "Claude, ChatGPT, Gemini, Grok, Claude Code and Codex belong to their companies. Oncetold is independent of them.",
} as const;

/** The links that live inside the always-open header. */
export const BAR_PAGES = [
  "howItWorks",
  "assistants",
  "documentation",
  "trust",
] as const;
