import { limits } from "@/configuration/limits";

/** Who a person can tell something. */
export const TELLERS = [
  "claude",
  "chatgpt",
  "gemini",
  "grok",
  "terminal",
] as const;

export type Teller = (typeof TELLERS)[number];

export const TERMINAL_NAME = "Terminal";

export const factRouteTexts = {
  title: "How it works",
  text: "Pick who you tell, and follow the fact. It passes four stops, and then all the others know it.",
  tellersLabel: "Who do you tell?",
  answersLabel: "Who knows it afterwards",
  more: "The whole story, step by step",
};

export interface ToldFact {
  /** What a person says. */
  told: string;
  name: string;
  value: string;
  /** What was true until now. */
  before?: string;
  /** What another assistant answers later. */
  answer: string;
}

export const toldFacts: Record<Teller, ToldFact> = {
  claude: {
    told: "We launch on 12 April, not in March.",
    name: "launch",
    value: "12 April",
    before: "15 March",
    answer: "You launch on 12 April.",
  },
  chatgpt: {
    told: "Let's use Postgres for the database.",
    name: "database",
    value: "Postgres",
    answer: "You chose Postgres.",
  },
  gemini: {
    told: "Rahul takes over the design from Maya.",
    name: "design",
    value: "Rahul",
    before: "Maya",
    answer: "Rahul does the design.",
  },
  grok: {
    told: "Refunds are still open.",
    name: "still open",
    value: "refunds",
    answer: "Only refunds are open.",
  },
  terminal: {
    told: "Payments work in test mode.",
    name: "payments",
    value: "test mode",
    answer: "Payments are in test mode.",
  },
};

export interface RouteStop {
  key: "door" | "check" | "keep" | "hand-out";
  title: string;
  text: string;
}

export const routeStops: RouteStop[] = [
  {
    key: "door",
    title: "At the door",
    text: "Each assistant signs in with its own access. You choose the spaces it may open.",
  },
  {
    key: "check",
    title: "Checked first",
    text: `One short sentence, ${limits.factCharacters} characters at most. Passwords and keys are turned away.`,
  },
  {
    key: "keep",
    title: "Kept once",
    text: "The new fact takes the old one's place. The old one stays in the history.",
  },
  {
    key: "hand-out",
    title: "Handed out",
    text: "Whoever asks next gets the current facts as one short text. No AI in between.",
  },
];
