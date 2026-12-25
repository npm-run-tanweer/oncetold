/** The same made-up projects as on the landing page. */

export interface ExampleFact {
  text: string;
  kind: string;
  /** An assistant below, or "Website". */
  source: string;
  daysAgo: number;
  /** The text of an earlier fact. */
  replaces?: string;
  isPinned?: boolean;
}

export const exampleConnections = [
  {
    label: "Claude",
    daysAgo: 29,
    spaces: [
      { space: "Work", isOpenForSaving: true },
      { space: "Personal", isOpenForSaving: true },
    ],
  },
  {
    label: "ChatGPT",
    daysAgo: 28,
    spaces: [
      { space: "Work", isOpenForSaving: true },
      { space: "Personal", isOpenForSaving: true },
    ],
  },
  {
    label: "Gemini",
    daysAgo: 21,
    spaces: [{ space: "Work", isOpenForSaving: true }],
  },
  {
    label: "Grok",
    daysAgo: 14,
    spaces: [
      { space: "Work", isOpenForSaving: true },
      { space: "Personal", isOpenForSaving: false },
    ],
  },
];

export const exampleProjects: {
  space: string;
  name: string;
  description: string;
  nicknames: string[];
  facts: ExampleFact[];
}[] = [
  {
    space: "Work",
    name: "Court Booking App",
    description:
      "A mobile app for booking tennis courts in Pune",
    nicknames: ["Court app"],
    facts: [
      {
        text: "It is for players in Pune who book by the hour, at 14 clubs to start with.",
        kind: "background",
        source: "Claude",
        daysAgo: 28,
      },
      {
        text: "Rahul designs the app and Priya runs marketing.",
        kind: "background",
        source: "Gemini",
        daysAgo: 20,
      },
      {
        text: "The database is MongoDB, because our data fits documents cleanly.",
        kind: "decision",
        source: "Website",
        daysAgo: 22,
      },
      {
        text: "Launch is on 15 March 2027.",
        kind: "decision",
        source: "Claude",
        daysAgo: 15,
      },
      {
        text: "Launch is on 12 April 2027, because app review is slow.",
        kind: "decision",
        source: "ChatGPT",
        daysAgo: 1,
        replaces: "Launch is on 15 March 2027.",
        isPinned: true,
      },
      {
        text: "Players can cancel for free up to four hours before.",
        kind: "decision",
        source: "ChatGPT",
        daysAgo: 9,
      },
      {
        text: "Payments work in test mode.",
        kind: "status",
        source: "Gemini",
        daysAgo: 5,
      },
      {
        text: "Choose a provider for refunds.",
        kind: "open_item",
        source: "Grok",
        daysAgo: 3,
      },
      {
        text: "Ask the clubs for photos of every court.",
        kind: "open_item",
        source: "Claude",
        daysAgo: 6,
      },
    ],
  },
  {
    space: "Work",
    name: "New website",
    description: "The company site, rewritten from scratch",
    nicknames: [],
    facts: [
      {
        text: "It replaces the old site before the spring trade fair.",
        kind: "background",
        source: "ChatGPT",
        daysAgo: 19,
      },
      {
        text: "The first draft of the front page is with the owners.",
        kind: "status",
        source: "ChatGPT",
        daysAgo: 4,
      },
      {
        text: "No stock photos, only our own.",
        kind: "decision",
        source: "Grok",
        daysAgo: 8,
      },
    ],
  },
  {
    space: "Personal",
    name: "Kitchen",
    description: "The new kitchen, planned for the summer",
    nicknames: [],
    facts: [
      {
        text: "The budget is 6 lakh rupees, including the floor.",
        kind: "decision",
        source: "Claude",
        daysAgo: 12,
      },
      {
        text: "Get a second offer for the worktop.",
        kind: "open_item",
        source: "ChatGPT",
        daysAgo: 2,
      },
    ],
  },
  {
    space: "Personal",
    name: "Trip to Japan",
    description: "Two weeks in October 2027",
    nicknames: [],
    facts: [
      {
        text: "Fly into Osaka and home from Tokyo.",
        kind: "decision",
        source: "ChatGPT",
        daysAgo: 17,
      },
    ],
  },
];

export const examplePersonFacts: {
  space: string;
  facts: ExampleFact[];
}[] = [
  {
    space: "Work",
    facts: [
      {
        text: "Prefers short answers with the decision first.",
        kind: "preference",
        source: "Claude",
        daysAgo: 24,
      },
      {
        text: "Runs product and engineering for a team of five.",
        kind: "background",
        source: "ChatGPT",
        daysAgo: 23,
      },
    ],
  },
  {
    space: "Personal",
    facts: [
      {
        text: "Vegetarian, and allergic to peanuts.",
        kind: "background",
        source: "ChatGPT",
        daysAgo: 16,
      },
    ],
  },
];

/** Days ago, and who looked something up that day. */
export const exampleReadings: [number, string[]][] = [
  [27, ["Claude"]],
  [26, ["ChatGPT", "Claude"]],
  [24, ["ChatGPT"]],
  [22, ["Claude", "Claude", "ChatGPT"]],
  [20, ["Gemini", "ChatGPT"]],
  [19, ["Claude", "ChatGPT", "ChatGPT", "Gemini"]],
  [17, ["Claude", "ChatGPT"]],
  [15, ["Claude", "Claude", "ChatGPT", "Gemini"]],
  [14, ["ChatGPT", "Gemini"]],
  [13, ["Grok", "Claude"]],
  [
    12,
    ["Claude", "Claude", "ChatGPT", "Gemini", "ChatGPT"],
  ],
  [10, ["ChatGPT", "Grok"]],
  [9, ["Claude", "ChatGPT", "ChatGPT", "Grok"]],
  [8, ["Claude", "Gemini", "ChatGPT", "Claude", "ChatGPT"]],
  [6, ["Claude", "ChatGPT", "Grok"]],
  [
    5,
    [
      "Claude",
      "Claude",
      "ChatGPT",
      "ChatGPT",
      "Gemini",
      "Gemini",
    ],
  ],
  [4, ["ChatGPT", "Claude", "Grok"]],
  [3, ["Claude", "Claude", "ChatGPT", "Gemini", "Grok"]],
  [2, ["ChatGPT", "ChatGPT", "Claude", "Gemini"]],
  [
    1,
    [
      "Claude",
      "Claude",
      "Claude",
      "ChatGPT",
      "ChatGPT",
      "Gemini",
      "Grok",
    ],
  ],
  [0, ["Claude", "ChatGPT", "Claude"]],
];
