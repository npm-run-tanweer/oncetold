import { factKinds } from "@/configuration/fact-kinds";
import type { FactKind } from "@/modules/facts/types/facts.types";

export interface PracticeFact {
  id: string;
  kind: FactKind;
  text: string;
  /** Who said it and when, as the tool prints it. */
  source: string;
}

export interface PracticeResult {
  facts: PracticeFact[];
  answer: string;
}

const PROJECT = "Court Booking App";

const KINDS = Object.keys(factKinds) as FactKind[];

export const PRACTICE_FACTS: PracticeFact[] = [
  {
    id: "f_vru7b6xa",
    kind: "status",
    text: "Payments work in test mode.",
    source: "Gemini, 20 Dec 2026",
  },
  {
    id: "f_9yj8kx4u",
    kind: "decision",
    text: "Launch is on 12 April 2027, because app review is slow.",
    source: "ChatGPT, 24 Dec 2026, pinned",
  },
  {
    id: "f_6khhcp2n",
    kind: "decision",
    text: "The database is MongoDB, because our data fits documents cleanly.",
    source: "Website, 3 Dec 2026",
  },
  {
    id: "f_wpq5tncv",
    kind: "open_item",
    text: "Choose a provider for refunds.",
    source: "Grok, 22 Dec 2026",
  },
];

const HELP = `Here you can try:
  show                  Show what is true about the project
  find <words>          Search its facts
  tell "<fact>"         Save a fact, with --kind or --replaces
  done <fact id>        Mark a fact as finished
  clear                 Empty this window`;

/** Commands that need a real account or a real folder. */
const ONLY_IN_THE_TOOL = new Set([
  "login",
  "logout",
  "status",
  "new",
  "link",
  "codex",
]);

const WORDS = /"([^"]*)"|'([^']*)'|(\S+)/g;
const OWN_NAME = /^\s*(?:\$\s*)?(?:npx\s+)?oncetold\b/;
const SECRET_WORDS =
  /\b(?:password|passcode|api key|pin)\b[^.]*\b(?:is|=|:)\s*\S+/i;

/**
 * A small stand-in for the real tool, for people who want
 * to feel it first. It answers in the same words, keeps
 * everything in this page, and sends nothing.
 */
export function runPracticeCommand(
  facts: PracticeFact[],
  line: string,
  newId: string,
): PracticeResult {
  const [name = "help", ...words] = [
    ...line.replace(OWN_NAME, "").matchAll(WORDS),
  ].map(
    ([, doubleQuoted, quoted, plain]) =>
      doubleQuoted ?? quoted ?? plain ?? "",
  );
  switch (name) {
    case "show": {
      return { facts, answer: showProject(facts) };
    }
    case "find": {
      return { facts, answer: findFacts(facts, words) };
    }
    case "tell": {
      return tellFact(facts, words, newId);
    }
    case "done": {
      return finishFact(facts, words[0] ?? "");
    }
    case "help":
    case "--help": {
      return { facts, answer: HELP };
    }
    default: {
      return {
        facts,
        answer: ONLY_IN_THE_TOOL.has(name)
          ? `“${name}” needs the real tool and your account. ${HELP}`
          : `There is no command “${name}”. ${HELP}`,
      };
    }
  }
}

function showProject(facts: PracticeFact[]): string {
  const sections = KINDS.flatMap((kind) => {
    const own = facts.filter((fact) => fact.kind === kind);
    return own.length > 0
      ? [
          factKinds[kind].heading,
          ...own.map((fact) => describe(fact)),
        ]
      : [];
  });
  return [
    `${PROJECT} (p_3nr4v3pn), in space Work`,
    `${countFacts(facts.length, "current fact")}, all shown.`,
    "",
    ...sections,
  ].join("\n");
}

function findFacts(
  facts: PracticeFact[],
  words: string[],
): string {
  const wanted = words.map((word) => word.toLowerCase());
  const found = facts.filter(({ text }) =>
    wanted.some((word) =>
      text.toLowerCase().includes(word),
    ),
  );
  if (found.length === 0) {
    return `Nothing matches in the project ${PROJECT}.`;
  }
  return [
    `${countFacts(found.length, "fact")} found in the project ${PROJECT}, ${found.length} shown.`,
    ...found.map((fact) => describe(fact)),
  ].join("\n");
}

function tellFact(
  facts: PracticeFact[],
  words: string[],
  newId: string,
): PracticeResult {
  const kind = readOption(words, "--kind") ?? "status";
  const replacedId = readOption(words, "--replaces");
  const text = words
    .filter(
      (word, index) =>
        !word.startsWith("--") &&
        !words[index - 1]?.startsWith("--"),
    )
    .join(" ");
  if (!text) {
    return {
      facts,
      answer:
        'There is nothing to save. Write the fact in quotes: oncetold tell "The launch is on 12 April."',
    };
  }
  const knownKind = KINDS.find((known) => known === kind);
  if (!knownKind) {
    return {
      facts,
      answer: `There is no kind “${kind}”. Pick one of these: ${KINDS.join(", ")}.`,
    };
  }
  if (SECRET_WORDS.test(text)) {
    return {
      facts,
      answer:
        "Not saved. It looks like it contains a password, and secrets can't be stored here.",
    };
  }
  const same = facts.find(
    (fact) =>
      fact.text.toLowerCase() === text.toLowerCase(),
  );
  if (same) {
    return {
      facts,
      answer: `Already known as ${same.id}. Nothing new was stored.`,
    };
  }
  const isReplacing = facts.some(
    ({ id }) => id === replacedId,
  );
  return {
    facts: [
      {
        id: newId,
        kind: knownKind,
        text,
        source: "Your terminal, just now",
      },
      ...facts.filter(({ id }) => id !== replacedId),
    ],
    answer: isReplacing
      ? `Saved as ${newId}. It replaces ${replacedId}.`
      : `Saved as ${newId}.`,
  };
}

function finishFact(
  facts: PracticeFact[],
  factId: string,
): PracticeResult {
  const finished = facts.find(({ id }) => id === factId);
  if (!finished) {
    return {
      facts,
      answer: factId
        ? `${factId} wasn't changed. This fact isn't there any more.`
        : "Which fact is done? Add its id, for example: oncetold done f_wpq5tncv. The ids are in oncetold show.",
    };
  }
  return {
    facts: facts.filter((fact) => fact !== finished),
    answer: `${factId} is finished: "${finished.text}"`,
  };
}

function readOption(
  words: string[],
  name: string,
): string | undefined {
  const position = words.indexOf(name);
  return position === -1 ? undefined : words[position + 1];
}

function describe({
  id,
  text,
  source,
}: PracticeFact): string {
  return `- ${id} ${text} (${source})`;
}

function countFacts(count: number, name: string): string {
  return `${count} ${name}${count === 1 ? "" : "s"}`;
}
