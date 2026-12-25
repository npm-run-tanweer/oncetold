import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { text } from "node:stream/consumers";

import { requestSummary } from "../claude-code/service.mjs";

const KEY = /^otk_[\w-]{20,}$/;
/** Has the right form, but no project gets this id. */
const NO_PROJECT_ID = "p_22222222";

/** The key isn't shown while it is typed or pasted. */
export async function askForKey() {
  if (!process.stdin.isTTY) {
    return (await text(process.stdin)).trim();
  }
  const silentOutput = new Writable({
    write: (_chunk, _encoding, onDone) => onDone(),
  });
  const terminal = createInterface({
    input: process.stdin,
    output: silentOutput,
    terminal: true,
  });
  process.stdout.write(
    "Paste the key from the website (it stays hidden): ",
  );
  const key = await terminal.question("");
  terminal.close();
  process.stdout.write("\n");
  return key.trim();
}

/** @param {string} key */
export async function checkKey(key) {
  if (!KEY.test(key)) {
    throw new Error(
      "This isn't a key. You can make one on the website: Connections, then Codex.",
    );
  }
  let answer;
  try {
    answer = await requestSummary(NO_PROJECT_ID, key);
  } catch {
    console.log(
      "The service didn't answer, so the key isn't checked yet.",
    );
    return;
  }
  if (answer.status === 401) {
    throw new Error(
      "The service doesn't know this key. It may have been removed. Make a new one on the website.",
    );
  }
}
