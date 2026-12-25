/**
 * Claude Code and Codex run this when a session starts. In
 * a folder that is linked to a project, it puts the facts
 * of that project into the session. It never gets in the
 * way: whatever goes wrong becomes one line of text.
 */
import path from "node:path";
import { text } from "node:stream/consumers";

import {
  findProjectId,
  readFirstLine,
  requestSummary,
} from "./service.mjs";

const NOT_LOADED =
  "the project summary didn't load. Your assistant can still look it up.";
const PROBLEMS = {
  noKey:
    "this folder is linked to a project, but the add-on has no key yet. You can make one on the website, under Connections.",
  401: "the add-on's key isn't valid any more. You can make a new one on the website, under Connections.",
  404: "the project linked to this folder isn't available. It may have been deleted.",
};

const projectId = await findProjectId(
  await readSessionFolder(),
);
if (projectId) {
  console.log(JSON.stringify(await loadFacts(projectId)));
}

/** Both tools describe the session as JSON on the input. */
async function readSessionFolder() {
  try {
    const session = JSON.parse(await text(process.stdin));
    return String(session.cwd ?? process.cwd());
  } catch {
    return process.cwd();
  }
}

/** @param {string} projectId */
async function loadFacts(projectId) {
  const pluginKey = process.env.CLAUDE_PLUGIN_OPTION_KEY;
  const key = pluginKey || (await readStoredKey());
  if (!key) return describeProblem(PROBLEMS.noKey);

  try {
    const answer = await requestSummary(projectId, key);
    if (!answer.ok) {
      return describeProblem(
        answer.status === 401 || answer.status === 404
          ? PROBLEMS[answer.status]
          : NOT_LOADED,
      );
    }
    const facts = await answer.text();
    const [projectName] = facts.split("\n", 1);
    return {
      // Codex shows every message as a warning.
      ...(pluginKey && {
        systemMessage: `Oncetold: ${projectName}`,
      }),
      hookSpecificOutput: {
        hookEventName: "SessionStart",
        additionalContext: facts,
      },
    };
  } catch {
    return describeProblem(NOT_LOADED);
  }
}

/** @param {string} problem */
function describeProblem(problem) {
  return { systemMessage: `Oncetold: ${problem}` };
}

/** For Codex, the setup keeps the key next to this file. */
function readStoredKey() {
  return readFirstLine(
    path.join(import.meta.dirname, "key"),
  );
}
