export const featuresTexts = {
  title: "One memory that stays right.",
  changes: {
    title: "New facts replace old ones",
    text: "Nobody works with last month's date. The old one stays in the history, with who changed it and when.",
    history: [
      {
        source: "gemini",
        text: "Launch is on 1 February",
        date: "2 Dec",
        isCurrent: false,
      },
      {
        source: "chatgpt",
        text: "Launch is on 15 March",
        date: "10 Dec",
        isCurrent: false,
      },
      {
        source: "claude",
        text: "Launch is on 12 April",
        date: "24 Dec",
        isCurrent: true,
      },
    ],
  },
  spaces: {
    title: "Work stays in Work",
    text: "Facts are shared inside a space, never between spaces. You pick what each assistant can open.",
    hint: "What ChatGPT can open",
    open: "Open",
    closed: "Closed",
    spaces: [
      { name: "Work", isOpen: true },
      { name: "Personal", isOpen: false },
      { name: "Mehta Interiors", isOpen: false },
    ],
  },
  refusals: {
    title: "Secrets are turned away",
    text: "Passwords, access keys, card numbers and government IDs are refused before anything is stored.",
    attempt: "The admin password is ••••••••••",
    answer: "Not saved. It looks like a password.",
  },
  conversations: {
    title: "Your chats stay where they are",
    text: "We only get short facts, at most 500 characters each. There is no way to send us a conversation.",
    chat: [
      "How long does app review take these days?",
      "Often a week or two, sometimes longer.",
      "Too slow for March. Let's launch on 12 April.",
      "Now help me write to the beta testers.",
    ],
    keptLine: 2,
    kept: "This line is kept",
  },
} as const;
