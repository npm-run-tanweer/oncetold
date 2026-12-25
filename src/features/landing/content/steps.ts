import type { FlatShapeName } from "@/components/shapes/flat-shapes";

export type StepKey = "connect" | "talk" | "ask" | "check";

export interface Step {
  key: StepKey;
  title: string;
  text: string;
  shape: FlatShapeName;
}

export const stepsTexts = {
  title: "Set it up once. Then just talk.",
  text: "This is all there is to it, from the first click to the first answer.",
};

export const steps: Step[] = [
  {
    key: "connect",
    title: "Give your assistants one address.",
    text: "Paste it into the connector settings of Claude, ChatGPT, Gemini or Grok, sign in, and tick what each one may open.",
    shape: "plug",
  },
  {
    key: "talk",
    title: "Tell one of them something new.",
    text: "Talk as you always do. When you settle something, the assistant saves it here as one short fact.",
    shape: "speech",
  },
  {
    key: "ask",
    title: "Ask a different one, any day.",
    text: "It reads the project's facts before it answers. You don't explain anything twice.",
    shape: "answer",
  },
  {
    key: "check",
    title: "Change or undo it yourself.",
    text: "Every fact on your website says who saved it and when. If an assistant got it wrong, one press brings the old one back.",
    shape: "page",
  },
];

export const connectExample = {
  title: "Add a custom connector",
  name: "Name",
  address: "Address",
  copyAddress: "Copy the address",
  spaces: "Spaces it may open",
  spaceChoices: [
    { name: "Work", isOpen: true },
    { name: "Personal", isOpen: true },
    { name: "Mehta Interiors", isOpen: false },
  ],
  guides: "Steps for your assistant",
};

export const talkExample = {
  question:
    "App review is slow. Let's move the court app launch to 12 April.",
  activity: "Saved 1 fact",
  answer:
    "Done. It was 15 March, so I replaced the old date and noted why.",
};

export const askExample = {
  day: "The next day",
  question: "When does the court app launch?",
  activity: "Read Court Booking App",
  answerStart: "It launches ",
  answerFact: "on 12 April 2027",
  answerEnd:
    ". You moved it from 15 March because app review is slow.",
};

export const checkExample = {
  place: "Work",
  project: "Court Booking App",
  kind: "Decisions",
  newFact: {
    text: "Launch is on 12 April 2027, because app review is slow.",
    savedOn: "24 Dec",
  },
  oldFact: {
    text: "Launch is on 15 March 2027.",
    savedOn: "10 Dec",
  },
  undo: "Undo",
  undone: "Undone. The earlier date is back.",
  again: "Start again",
  history: "Earlier",
};
