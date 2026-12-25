import { text as readAll } from "node:stream/consumers";

import {
  findProjectId,
  SERVICE_ADDRESS,
} from "../claude-code/service.mjs";
import { askForKey, checkKey } from "../codex/key.mjs";
import {
  removeFromCodex,
  setUpCodex,
} from "../codex/setup.mjs";
import { askService, showAnswer } from "./answers.mjs";
import {
  forgetSignIn,
  NOT_SIGNED_IN,
  readSignIn,
} from "./kept-sign-in.mjs";
import { linkFolder } from "./link-folder.mjs";
import { print } from "./print.mjs";
import { revokeSignIn, signIn } from "./sign-in.mjs";

const FACT_KINDS = [
  "status",
  "decision",
  "open_item",
  "preference",
  "background",
];
/** The service takes this many in one call. */
const FACTS_PER_CALL = 10;
const FACTS_PER_FINISH = 20;

/**
 * @typedef {object} Options
 * @property {string} [address]
 * @property {string} [project]
 * @property {string} [space]
 * @property {string} [kind]
 * @property {string[]} [replaces]
 * @property {string} [description]
 * @property {string} [from]
 * @property {boolean} [about-me]
 * @property {boolean} [even-if-similar]
 * @property {boolean} [history]
 * @property {boolean} [json]
 * @property {boolean} [remove]
 */

/**
 * @param {string[]} _words
 * @param {Options} options
 */
export async function logIn(
  _words,
  { address = SERVICE_ADDRESS },
) {
  const oldSignIn = await readSignIn();
  const terminalName = await signIn(address);
  if (oldSignIn) await revokeSignIn(oldSignIn);
  print(
    `Signed in. The website lists this terminal as “${terminalName}”. Try: oncetold show`,
  );
}

export async function logOut() {
  const oldSignIn = await readSignIn();
  if (!oldSignIn) {
    print("You aren't signed in on this computer.");
    return;
  }
  // First, so that it's gone even without a connection.
  await forgetSignIn();
  const isRevoked = await revokeSignIn(oldSignIn);
  print(
    isRevoked
      ? "Signed out. The website still lists this terminal under Connections, where you can remove it."
      : `Signed out on this computer, but ${oldSignIn.address} didn't answer. Remove this terminal on the website too, under Connections.`,
  );
}

export async function showStatus() {
  const currentSignIn = await readSignIn();
  if (!currentSignIn) throw new Error(NOT_SIGNED_IN);
  const projectId = await findProjectId(process.cwd());
  print(
    [
      `Signed in at ${currentSignIn.address} as “${currentSignIn.terminalName}”.`,
      projectId
        ? `This folder is linked to ${projectId}.`
        : "This folder isn't linked to a project.",
      "",
    ].join("\n"),
  );
  const outcome = await askService("get_context", {});
  showAnswer({
    ...outcome,
    text: leaveOutFacts(outcome.text),
  });
}

/**
 * @param {string[]} words
 * @param {Options} options
 */
export async function showProject(words, options) {
  const { space, json } = options;
  const project = words.join(" ") || undefined;
  showAnswer(
    await askService("get_context", {
      project: await chooseProject({ project, space }),
      space,
    }),
    { json },
  );
}

/**
 * @param {string[]} words
 * @param {Options} options
 */
export async function findFacts(words, options) {
  showAnswer(
    await askService("search_facts", {
      ...(words.length > 0 && {
        queries: [words.join(" ")],
      }),
      project: await chooseProject(options),
      space: options.space,
      include_past: options.history,
      cursor: options.from,
    }),
    options,
  );
}

/**
 * @param {string[]} words
 * @param {Options} options
 */
export async function tellFacts(words, options) {
  const isAboutPerson = options["about-me"];
  const kind =
    options.kind ??
    (isAboutPerson ? "preference" : "status");
  if (!FACT_KINDS.includes(kind)) {
    throw new Error(
      `There is no kind “${kind}”. Pick one of these: ${FACT_KINDS.join(", ")}.`,
    );
  }
  const texts =
    words.length > 0
      ? [words.join(" ")]
      : await readPipedLines();
  if (texts.length === 0) {
    throw new Error(
      'There is nothing to save. Write the fact in quotes: oncetold tell "The launch is on 12 April."',
    );
  }
  if (options.replaces && texts.length > 1) {
    throw new Error(
      "With --replaces, save one fact at a time.",
    );
  }

  const project = await chooseProject(options);
  await sendInParts(
    texts,
    FACTS_PER_CALL,
    async (part) =>
      askService("save_facts", {
        project,
        space: options.space,
        facts: part.map((text) => ({
          text,
          kind,
          about_person: isAboutPerson,
          replaces: options.replaces,
        })),
      }),
    options,
  );
}

/**
 * @param {string[]} factIds
 * @param {Options} options
 */
export async function finishFacts(factIds, options) {
  if (factIds.length === 0) {
    throw new Error(
      "Which fact is done? Add its id, for example: oncetold done f_k7m2qd9x. The ids are in oncetold show.",
    );
  }
  await sendInParts(
    factIds,
    FACTS_PER_FINISH,
    (part) =>
      askService("close_facts", {
        facts: part,
        reason: "done",
      }),
    options,
  );
}

/**
 * @param {string[]} words
 * @param {Options} options
 */
export async function createProject(words, options) {
  const { description, space } = options;
  if (!description || words.length === 0) {
    throw new Error(
      'A project needs a name and one line about it: oncetold new "Court Booking App" --description "Booking site for tennis courts"',
    );
  }
  showAnswer(
    await askService("create_project", {
      name: words.join(" "),
      description,
      space,
      even_if_similar: options["even-if-similar"],
    }),
    options,
  );
}

/** @param {string[]} words */
export async function linkProject(words) {
  await linkFolder(words.join(" "));
}

/**
 * @param {string[]} _words
 * @param {Options} options
 */
export async function prepareCodex(
  _words,
  { remove: isRemoved },
) {
  if (isRemoved) {
    await removeFromCodex();
    print("Removed from Codex, and the key with it.");
    return;
  }
  const key = await askForKey();
  await checkKey(key);
  await setUpCodex(key);
  print(
    "Codex is set up. Start it, and it asks you to review the new hook: open /hooks and trust it.",
  );
}

/**
 * The project somebody names, or the one that this folder
 * is linked to. Who names a space means the whole space.
 *
 * @param {Options} options
 */
async function chooseProject({ project, space }) {
  return project || space
    ? project
    : ((await findProjectId(process.cwd())) ?? undefined);
}

/** One fact on each line, from a file or a program. */
async function readPipedLines() {
  if (process.stdin.isTTY) return [];
  const content = await readAll(process.stdin);
  return content
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

/**
 * Sends a long list in parts, and stops when a whole part
 * is refused, because the next ones would be as well.
 *
 * @param {string[]} items
 * @param {number} partSize
 * @param {(part: string[]) => ReturnType<typeof askService>} send
 * @param {Options} options
 */
async function sendInParts(items, partSize, send, options) {
  for (
    let sentCount = 0;
    sentCount < items.length;
    sentCount += partSize
  ) {
    const outcome = await send(
      items.slice(sentCount, sentCount + partSize),
    );
    showAnswer(outcome, options);
    if (outcome.isRefusedEntirely) {
      const leftCount = items.length - sentCount;
      if (sentCount > 0) {
        console.error(
          `The last ${leftCount} of ${items.length} weren't saved.`,
        );
      }
      return;
    }
  }
}

/**
 * The status names spaces and projects. Facts about the
 * person stand between the two and stay private.
 *
 * @param {string} overview
 */
function leaveOutFacts(overview) {
  return overview.replace(
    /^About the person, in space [^]*?\n(?=Projects$|There are no projects)/m,
    "",
  );
}
