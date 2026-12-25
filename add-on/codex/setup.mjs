import {
  copyFile,
  mkdir,
  readFile,
  rename,
  rm,
  writeFile,
} from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";

const CODEX_FOLDER =
  process.env.CODEX_HOME || path.join(homedir(), ".codex");
const HOOKS_FILE = path.join(CODEX_FOLDER, "hooks.json");
const OWN_FOLDER = path.join(CODEX_FOLDER, "oncetold");
const SCRIPT_FILE = path.join(
  OWN_FOLDER,
  "session-start.mjs",
);
const SCRIPT_SOURCE_FOLDER = path.join(
  import.meta.dirname,
  "..",
  "claude-code",
);
const SCRIPT_FILE_NAMES = [
  "session-start.mjs",
  "service.mjs",
];

const ONLY_FOR_THE_PERSON = { mode: 0o600 };

/** Enough for a long summary in any language, in tokens. */
const ADDITIONAL_CONTEXT_LIMIT = 8000;
const TIMEOUT_IN_SECONDS = 10;

/**
 * Stores the key and the script in Codex's own folder, and
 * asks Codex to run the script when a session starts.
 *
 * @param {string} key
 */
export async function setUpCodex(key) {
  const settings = await readHookSettings();
  await mkdir(OWN_FOLDER, { recursive: true, mode: 0o700 });
  await writeFile(
    path.join(OWN_FOLDER, "key"),
    `${key}\n`,
    ONLY_FOR_THE_PERSON,
  );
  for (const name of SCRIPT_FILE_NAMES) {
    await copyFile(
      path.join(SCRIPT_SOURCE_FOLDER, name),
      path.join(OWN_FOLDER, name),
    );
  }
  const otherSettings = removeOwnHook(settings);
  await writeHookSettings({
    ...otherSettings,
    hooks: {
      ...otherSettings.hooks,
      SessionStart: [
        ...(otherSettings.hooks.SessionStart ?? []),
        { hooks: [createOwnHook()] },
      ],
    },
  });
}

/** Undoes the setup and leaves everything else alone. */
export async function removeFromCodex() {
  const settings = removeOwnHook(await readHookSettings());
  const isAnythingLeft =
    Object.keys(settings).length > 1 ||
    Object.keys(settings.hooks).length > 0;
  await (isAnythingLeft
    ? writeHookSettings(settings)
    : rm(HOOKS_FILE, { force: true }));
  await rm(OWN_FOLDER, { recursive: true, force: true });
}

function createOwnHook() {
  return {
    type: "command",
    command: `node ${quoteForShell(SCRIPT_FILE)}`,
    timeout: TIMEOUT_IN_SECONDS,
    statusMessage: "Loading the project's facts",
    additionalContextLimit: ADDITIONAL_CONTEXT_LIMIT,
  };
}

/**
 * Forward slashes and double quotes work in every shell on
 * Windows. Elsewhere, single quotes keep each character.
 *
 * @param {string} file
 */
function quoteForShell(file) {
  return process.platform === "win32"
    ? `"${file.replaceAll("\\", "/")}"`
    : `'${file.replaceAll("'", String.raw`'\''`)}'`;
}

/**
 * @typedef {{ command?: string }} Hook
 * @typedef {{ hooks?: Hook[] }} HookGroup
 * @typedef {{ hooks: Record<string, HookGroup[]> }} HookSettings
 */

/** @returns {Promise<HookSettings>} */
async function readHookSettings() {
  let content;
  try {
    content = await readFile(HOOKS_FILE, "utf8");
  } catch (error) {
    if (/** @type {any} */ (error).code === "ENOENT") {
      return { hooks: {} };
    }
    throw error;
  }
  try {
    const settings = JSON.parse(content);
    return { ...settings, hooks: settings.hooks ?? {} };
  } catch {
    throw new Error(
      `${HOOKS_FILE} isn't valid JSON, so it was left as it is. Correct it, then run this again.`,
    );
  }
}

/** @param {HookSettings} settings */
async function writeHookSettings(settings) {
  const newFile = `${HOOKS_FILE}.new`;
  await writeFile(
    newFile,
    `${JSON.stringify(settings, null, 2)}\n`,
  );
  // Codex never sees a file that is only half written.
  await rename(newFile, HOOKS_FILE);
}

/**
 * Takes out our entry, wherever it is, and nothing else.
 *
 * @param {HookSettings} settings
 * @returns {HookSettings}
 */
function removeOwnHook(settings) {
  const ownCommand = createOwnHook().command;
  const hooks = Object.fromEntries(
    Object.entries(settings.hooks).flatMap(
      ([event, groups]) => {
        const otherGroups = groups
          .map((group) => ({
            ...group,
            hooks: group.hooks?.filter(
              ({ command }) => command !== ownCommand,
            ),
          }))
          .filter(({ hooks }) => hooks?.length !== 0);
        return otherGroups.length > 0
          ? [[event, otherGroups]]
          : [];
      },
    ),
  );
  return { ...settings, hooks };
}
