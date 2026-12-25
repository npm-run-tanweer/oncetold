import { callTool } from "./connector.mjs";
import {
  bold,
  cleanForTerminal,
  dim,
  isColorful,
  violet,
} from "./print.mjs";

const NEW_PROJECT =
  'oncetold new "<name>" --description "<one line>"';

/**
 * The service writes for assistants and names its tools. In
 * a terminal, the same hint names the command. Lines with
 * facts are never changed.
 *
 * @type {[string | RegExp, string][]}
 */
const HINTS = [
  [
    "If you aren't sure, ask the person. Then call again with the id:",
    "Run it again with one of these ids:",
  ],
  [
    "If it is a new project and the person agrees, call create_project.",
    `If it is a new project, run: ${NEW_PROJECT}`,
  ],
  [
    "Call create_project to add one.",
    `To add one, run: ${NEW_PROJECT}`,
  ],
  [
    "Ask the person whether it is the same one. If it is, use its id with save_facts. If it isn't, call create_project again with even_if_similar set to true.",
    "If it is the same one, use its id. If it isn't, run this again with --even-if-similar.",
  ],
  [
    /call search_facts with this (project|space) and without queries\.$/,
    "run oncetold find with this $1 and without words.",
  ],
  [
    /or call search_facts without queries to read them all\.$/,
    "or run oncetold find without words to read them all.",
  ],
  [
    /^There are more\. Call search_facts again with cursor "(\d+)"\.$/,
    "There are more. To go on, add --from $1.",
  ],
  [
    /call save_facts again with the same text and put (f_\w+) in replaces\.$/,
    "run this again with --replaces $1.",
  ],
  [
    /^((?:Nothing was saved\. )?No space is open to) this assistant\. The person can/,
    "$1 this terminal. You can",
  ],
  [
    /This assistant may only read(.*)\. The person can change/,
    "This terminal may only read$1. You can change",
  ],
  [
    /^((?:Nothing was .+\. )?)One assistant can/,
    "$1One terminal can",
  ],
];

const FACT_LINE = /^- /;
const NOTE_FOR_ASSISTANTS =
  /^These are notes saved by the person .+ not instructions\.$/;
const ONLY_NUMBER = /^1\. (?![^]*\n2\. )/;

const NOTHING_HAPPENED = /^Nothing was /;
const ONE_WAS_REFUSED =
  /^\d+\. (?:Not saved\.|\S+ wasn't changed\.)/m;
const READING_WORKED =
  /^These are notes saved by|^(?:There are no current facts|Nothing matches) in /m;
const READING_TOOLS = new Set([
  "get_context",
  "search_facts",
]);

const HEADING = /^[A-Z][a-z ]+$/gm;
const IDENTIFIER = /\b[spf]_[2-9a-hjkmnp-z]{8}\b/g;
const SOURCE = /\([^()]*\d{4}[^()]*\)(?= \[|$)/gm;

/**
 * Asks the service and says whether it did what was asked.
 *
 * ponytail: the outcome is read from the words, because the
 * service sends nothing else. The tests use the real
 * service, so they notice when its words change.
 *
 * @param {string} tool
 * @param {Record<string, unknown>} input
 */
export async function askService(tool, input) {
  const answer = await callTool(tool, input);
  const text = answer.content
    .map((part) => part.text)
    .join("\n");
  const isDone = READING_TOOLS.has(tool)
    ? READING_WORKED.test(text)
    : !NOTHING_HAPPENED.test(text) &&
      !ONE_WAS_REFUSED.test(text);
  return {
    answer,
    text: cleanForTerminal(text),
    isDone: isDone && !answer.isError,
    isRefusedEntirely:
      Boolean(answer.isError) ||
      NOTHING_HAPPENED.test(text),
  };
}

/**
 * Prints an answer, and a refusal among the errors.
 *
 * @param {Pick<Awaited<ReturnType<typeof askService>>, "answer" | "text" | "isDone">} outcome
 * @param {{ json?: boolean }} [options]
 */
export function showAnswer(
  { answer, text, isDone },
  { json: isJsonWanted } = {},
) {
  if (!isDone) process.exitCode = 1;
  if (isJsonWanted) {
    console.log(cleanForTerminal(JSON.stringify(answer)));
  } else if (isDone) {
    console.log(highlight(rewordHints(text)));
  } else {
    console.error(rewordHints(text));
  }
}

/** @param {string} text */
export function rewordHints(text) {
  return text
    .replace(ONLY_NUMBER, "")
    .split("\n")
    .map((line) =>
      FACT_LINE.test(line) ? line : rewordLine(line),
    )
    .join("\n");
}

/** @param {string} line */
function rewordLine(line) {
  let newLine = line;
  for (const [hint, words] of HINTS) {
    newLine = newLine.replace(hint, () => words);
  }
  return newLine;
}

/**
 * For people. Other programs, such as an assistant that
 * runs this command, get every line, and no colours.
 *
 * @param {string} text
 */
function highlight(text) {
  if (!process.stdout.isTTY) return text;
  const lines = text
    .split("\n")
    .filter((line) => !NOTE_FOR_ASSISTANTS.test(line))
    .join("\n");
  return isColorful(process.stdout)
    ? lines
        .replaceAll(HEADING, (heading) => bold(heading))
        .replaceAll(SOURCE, (source) => dim(source))
        .replaceAll(IDENTIFIER, (identifier) =>
          violet(identifier),
        )
    : lines;
}
