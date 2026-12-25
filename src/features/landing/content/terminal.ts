import type { TerminalLine } from "@/components/code/time-lines";

export const terminalTexts = {
  title: "Your terminal knows it too.",
  text: "One small command for everything: save a fact, look one up, or load a whole project before you start. It uses the same spaces and the same rules as your assistants.",
  choiceLabel: "What you can do in the terminal",
  copy: "Copy the command",
  reference: "All commands",
  comingSoon:
    "The terminal tool isn't published yet. This is what it does.",
};

export interface TerminalLesson {
  key: string;
  title: string;
  text: string;
  lines: TerminalLine[];
}

/** These are the tool's own answers, for example facts. */
export const terminalLessons: TerminalLesson[] = [
  {
    key: "login",
    title: "Sign in once",
    text: "Your browser opens, and you pick the spaces it may use.",
    lines: [
      { kind: "command", text: "oncetold login" },
      {
        kind: "answer",
        text: "Sign in and pick what this terminal may open:",
      },
      {
        kind: "answer",
        text: "Signed in. The website lists this terminal as “Terminal on studio”. Try: oncetold show",
      },
      { kind: "command", text: "oncetold status" },
      {
        kind: "answer",
        text: "Spaces\n- s_r577pgb8 Personal (you may read and save)\n- s_d9msmbvz Work (you may read and save)\nProjects\n- p_3nr4v3pn Court Booking App, in space Work.\n- p_wj2ca79z Kitchen, in space Personal.",
      },
    ],
  },
  {
    key: "tell",
    title: "Save a fact",
    text: "Your assistants know it the next time they look.",
    lines: [
      {
        kind: "command",
        text: 'oncetold tell "Launch is on 12 April 2027, because app review is slow." --kind decision',
      },
      { kind: "answer", text: "Saved as f_9yj8kx4u." },
      {
        kind: "command",
        text: 'oncetold tell "The admin password is hunter2hunter2"',
      },
      {
        kind: "answer",
        text: "Not saved. It looks like it contains a password, and secrets can't be stored here.",
      },
    ],
  },
  {
    key: "find",
    title: "Look something up",
    text: "With who said it, and when.",
    lines: [
      { kind: "command", text: "oncetold find refunds" },
      {
        kind: "answer",
        text: "1 fact found in the project Court Booking App, 1 shown.\n- f_wpq5tncv Choose a provider for refunds. (Grok, 22 Dec 2026)",
      },
      {
        kind: "command",
        text: "oncetold done f_wpq5tncv",
      },
      {
        kind: "answer",
        text: 'f_wpq5tncv is finished: "Choose a provider for refunds."',
      },
    ],
  },
  {
    key: "show",
    title: "Load a project",
    text: "The same short text that your assistants read.",
    lines: [
      {
        kind: "command",
        text: 'oncetold show "Court Booking App"',
      },
      {
        kind: "answer",
        text: "Court Booking App (p_3nr4v3pn), in space Work\nA mobile app for booking tennis courts in Pune\n\nWhere it stands\n- f_vru7b6xa Payments work in test mode. (Gemini, 20 Dec 2026)\nDecided\n- f_9yj8kx4u Launch is on 12 April 2027, because app review is slow. (ChatGPT, 24 Dec 2026, pinned)\nStill open\n- f_wpq5tncv Choose a provider for refunds. (Grok, 22 Dec 2026)",
      },
    ],
  },
  {
    key: "link",
    title: "Link a folder",
    text: "From then on, the folder knows its project.",
    lines: [
      {
        kind: "command",
        text: 'oncetold link "Court Booking App"',
      },
      {
        kind: "answer",
        text: "This folder is linked to Court Booking App (p_3nr4v3pn).",
      },
      {
        kind: "command",
        text: 'oncetold tell "Payments work in test mode."',
      },
      { kind: "answer", text: "Saved as f_vru7b6xa." },
    ],
  },
  {
    key: "pipe",
    title: "Send a whole list",
    text: "One fact on each line, from any other command.",
    lines: [
      {
        kind: "command",
        text: "cat decisions.txt | oncetold tell --kind decision",
      },
      {
        kind: "answer",
        text: "1. Saved as f_zjpnp7t7.\n2. Saved as f_muh5wrfu.\n3. Saved as f_6khhcp2n.",
      },
    ],
  },
];
