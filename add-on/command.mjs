#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { parseArgs } from "node:util";

import {
  createProject,
  findFacts,
  finishFacts,
  linkProject,
  logIn,
  logOut,
  prepareCodex,
  showProject,
  showStatus,
  tellFacts,
} from "./terminal/commands.mjs";
import { createHelp } from "./terminal/help.mjs";
import { cleanForTerminal } from "./terminal/print.mjs";

const TEXT = /** @type {const} */ ({ type: "string" });
const SWITCH = /** @type {const} */ ({ type: "boolean" });
const PLACE = { project: TEXT, space: TEXT };

/** What each command does, and the options it knows. */
const COMMANDS = new Map([
  ["login", { run: logIn, options: { address: TEXT } }],
  ["logout", { run: logOut, options: {} }],
  ["status", { run: showStatus, options: {} }],
  [
    "show",
    {
      run: showProject,
      options: { space: TEXT, json: SWITCH },
    },
  ],
  [
    "find",
    {
      run: findFacts,
      options: {
        ...PLACE,
        history: SWITCH,
        from: TEXT,
        json: SWITCH,
      },
    },
  ],
  [
    "tell",
    {
      run: tellFacts,
      options: {
        ...PLACE,
        kind: TEXT,
        replaces: { ...TEXT, multiple: true },
        "about-me": SWITCH,
        json: SWITCH,
      },
    },
  ],
  ["done", { run: finishFacts, options: { json: SWITCH } }],
  [
    "new",
    {
      run: createProject,
      options: {
        space: TEXT,
        description: TEXT,
        "even-if-similar": SWITCH,
        json: SWITCH,
      },
    },
  ],
  ["link", { run: linkProject, options: {} }],
  [
    "codex",
    { run: prepareCodex, options: { remove: SWITCH } },
  ],
]);
const HELP_WORDS = new Set(["help", "--help", "-h"]);
const VERSION_WORDS = new Set(["--version", "-v"]);

try {
  await run(process.argv.slice(2));
} catch (error) {
  console.error(
    cleanForTerminal(/** @type {Error} */ (error).message),
  );
  process.exitCode = 1;
}

/** @param {string[]} words */
async function run([name = "help", ...words]) {
  if (VERSION_WORDS.has(name)) {
    console.log(await readVersion());
    return;
  }
  if (
    HELP_WORDS.has(name) ||
    words.some((word) => word === "--help" || word === "-h")
  ) {
    console.log(createHelp(await readVersion()));
    return;
  }
  const command = COMMANDS.get(name);
  if (!command) {
    throw new Error(
      `There is no command “${name}”. To see them all, run: oncetold help`,
    );
  }
  const { values, positionals } = readWords(
    words,
    command.options,
  );
  await command.run(positionals, values);
}

/**
 * @param {string[]} words
 * @param {import("node:util").ParseArgsOptionsConfig} options
 */
function readWords(words, options) {
  try {
    return parseArgs({
      args: words,
      options,
      allowPositionals: true,
    });
  } catch (error) {
    const [problem] = /** @type {Error} */ (
      error
    ).message.split(". ", 1);
    throw new Error(
      `${problem}. To see the options, run: oncetold help. If your text starts with a dash, put -- in front of it.`,
    );
  }
}

async function readVersion() {
  const packageFile = await readFile(
    new URL("package.json", import.meta.url),
    "utf8",
  );
  return JSON.parse(packageFile).version;
}
