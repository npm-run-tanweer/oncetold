import type { ChatAssistantKey } from "@/configuration/assistants";
import type { FactKind } from "@/modules/facts/types/facts.types";

export const keptFactsTexts = {
  title: "It keeps facts, not conversations.",
  text: "An assistant sends only short sentences like the one below. The rest of the chat never reaches us.",
  kindsLabel: "Kinds of facts",
  conversation: "From a chat with",
  kept: "What is kept",
};

export interface KeptFactExample {
  kind: FactKind;
  assistant: ChatAssistantKey;
  /** A chat in short lines. One line holds the news. */
  lines: { text: string; isNews?: boolean }[];
  fact: string;
}

export const keptFactExamples: [
  KeptFactExample,
  ...KeptFactExample[],
] = [
  {
    kind: "decision",
    assistant: "chatgpt",
    lines: [
      { text: "How long does app review take these days?" },
      { text: "Often a week or two, sometimes longer." },
      {
        text: "Too slow for March. Let's launch on 12 April.",
        isNews: true,
      },
      { text: "Now help me write to the beta testers." },
    ],
    fact: "Launch is on 12 April 2027, because app review is slow.",
  },
  {
    kind: "status",
    assistant: "gemini",
    lines: [
      { text: "Why does the test card keep failing?" },
      { text: "The key belongs to another account." },
      {
        text: "That was it! Payments work in test mode now.",
        isNews: true,
      },
      { text: "Thanks. Let's look at the booking screen." },
    ],
    fact: "Payments work in test mode.",
  },
  {
    kind: "open_item",
    assistant: "grok",
    lines: [
      {
        text: "Who usually handles refunds for small apps?",
      },
      { text: "Most use their payment provider." },
      {
        text: "I'm not sure yet. We'll choose one later.",
        isNews: true,
      },
      { text: "What else do we need before the launch?" },
    ],
    fact: "Choose a provider for refunds.",
  },
  {
    kind: "preference",
    assistant: "claude",
    lines: [
      { text: "Explain how the calendar sync works." },
      { text: "Of course! There are seven parts to this…" },
      {
        text: "Shorter, please. No jargon. Always.",
        isNews: true,
      },
      {
        text: "It checks the calendar every five minutes.",
      },
    ],
    fact: "Prefers short answers without jargon.",
  },
  {
    kind: "background",
    assistant: "claude",
    lines: [
      { text: "Can you draft the job list for next week?" },
      { text: "Sure. Who is working on the app?" },
      {
        text: "Rahul does the design, Priya the marketing.",
        isNews: true,
      },
      { text: "Then I'll make two short lists." },
    ],
    fact: "Rahul designs the app and Priya runs marketing.",
  },
];
