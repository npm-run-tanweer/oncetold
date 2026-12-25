import { writeFile } from "node:fs/promises";

import {
  isProjectId,
  LINK_FILE_NAME,
} from "../claude-code/service.mjs";
import { askService, showAnswer } from "./answers.mjs";
import { print } from "./print.mjs";

const PROJECT_LINE =
  /^(?<name>.+) \((?<id>p_[2-9a-hjkmnp-z]{8})\), in space /m;
const NEAR_MATCH = /^No project has exactly this name\./;

/**
 * An id works without being signed in, so that the command
 * from the website always does. A name is looked up.
 *
 * @param {string} project
 */
export async function linkFolder(project) {
  if (isProjectId(project)) {
    await writeLink(project);
    print(`This folder is linked to ${project}.`);
    return;
  }

  const outcome = await askService(
    "get_context",
    project ? { project } : {},
  );
  const found = PROJECT_LINE.exec(outcome.text)?.groups;
  if (!found || !outcome.isDone) {
    showAnswer(outcome);
    if (!outcome.isDone) return;
    throw new Error(
      "\nWhich project is it? Run: oncetold link <name or id>",
    );
  }
  if (NEAR_MATCH.test(outcome.text)) {
    throw new Error(
      `No project is called “${project}”. The closest one is ${found.name}. If you mean that one, run: oncetold link ${found.id}`,
    );
  }
  await writeLink(found.id ?? "");
  print(
    `This folder is linked to ${found.name} (${found.id}).`,
  );
}

/** @param {string} projectId */
async function writeLink(projectId) {
  try {
    await writeFile(LINK_FILE_NAME, `${projectId}\n`);
  } catch {
    throw new Error(
      `The file ${LINK_FILE_NAME} can't be written here. Go to the project's own folder and try again.`,
    );
  }
}
