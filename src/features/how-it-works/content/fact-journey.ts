import type { FlatShapeName } from "@/components/shapes/flat-shapes";

export const factJourneyTexts = {
  title: "The journey of one fact.",
  text: "A launch date moves. This is everything that happens, from your sentence to the next assistant's answer.",
};

export interface JourneyStop {
  key: string;
  title: string;
  text: string;
  shape: FlatShapeName;
  /** What passes between the two sides at this point. */
  exhibit: {
    label: string;
    text: string;
    isCode?: boolean;
    isCrossedOut?: boolean;
  };
}

export const journeyStops: JourneyStop[] = [
  {
    key: "say",
    title: "You settle something.",
    text: "You are talking to Claude, as on any other day. It notices that this will matter later, also to others.",
    shape: "speech",
    exhibit: {
      label: "You, in Claude",
      text: "App review is slow. Let's move the court app launch to 12 April.",
    },
  },
  {
    key: "send",
    title: "Claude sends one sentence.",
    text: "Not the chat. One statement that makes sense on its own, with its kind, its project, and which older fact it replaces.",
    shape: "exchange",
    exhibit: {
      label: "All that reaches us",
      text: 'project: "Court Booking App"\nkind: decision\ntext: "Launch is on 12 April 2027,\n because app review is slow."\nreplaces: f_7wm4ce2r',
      isCode: true,
    },
  },
  {
    key: "check",
    title: "We check it first.",
    text: "Is there a password or a card number in it? Is it short enough? May Claude save in this space? If not, nothing is stored, and Claude hears why.",
    shape: "shield",
    exhibit: {
      label: "What Claude hears back",
      text: "1. Saved as f_3hr8wz5t.\n   It replaces f_7wm4ce2r.",
      isCode: true,
    },
  },
  {
    key: "replace",
    title: "The old date steps back.",
    text: "It moves to the project's history, with who changed it and when. From now on, assistants only get the new one.",
    shape: "stairs",
    exhibit: {
      label: "In the history",
      text: "Launch is on 15 March 2027.",
      isCrossedOut: true,
    },
  },
  {
    key: "read",
    title: "ChatGPT reads it the next day.",
    text: "You ask when the app launches. ChatGPT loads the project before it answers, and gets a short text like this.",
    shape: "answer",
    exhibit: {
      label: "What ChatGPT gets",
      text: "Court Booking App, in space Work\nWhere it stands\n- Payments work in test mode.\n  (Gemini, 20 Dec 2026)\nDecided\n- Launch is on 12 April 2027,\n because app review is slow.\n  (Claude, 24 Dec 2026)",
      isCode: true,
    },
  },
  {
    key: "own",
    title: "You have the last word.",
    text: "Every fact is on your website. Edit it, pin it, finish it, undo it or delete it. Assistants can't delete anything.",
    shape: "page",
    exhibit: {
      label: "On your website",
      text: "Launch is on 12 April 2027, because app review is slow.",
    },
  },
];
