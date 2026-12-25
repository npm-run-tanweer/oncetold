import { readFile } from "node:fs/promises";
import path from "node:path";

/** The file in a folder that names the folder's project. */
export const LINK_FILE_NAME = ".oncetold";

/**
 * Where the service runs. Put the public address here
 * before you publish the package. The environment variable
 * is for people who run a copy of their own.
 */
export const SERVICE_ADDRESS =
  process.env.ONCETOLD_ADDRESS || "https://oncetold-ten.vercel.app/";

const HOST_NAMES_ON_THIS_COMPUTER = new Set([
  "localhost",
  "127.0.0.1",
  "[::1]",
]);

/** A session never waits longer, in milliseconds. */
const LONGEST_WAIT = 3000;

const PROJECT_ID = /^p_[2-9a-hjkmnp-z]{8}$/;

/** @param {string} text */
export function isProjectId(text) {
  return PROJECT_ID.test(text);
}

/**
 * Keys and sign-ins never travel in plain text, except
 * inside this computer.
 *
 * @param {string | URL} text
 */
export function requireSafeAddress(text) {
  const address = URL.canParse(text) ? new URL(text) : null;
  const isSafe =
    address?.protocol === "https:" ||
    (address?.protocol === "http:" &&
      HOST_NAMES_ON_THIS_COMPUTER.has(address.hostname));
  if (!address || !isSafe) {
    throw new Error(
      "The address has to start with https://. Only a copy on your own computer can do without.",
    );
  }
  return address;
}

/**
 * Asks for a project's facts. This sends the project's id
 * and the key, and nothing about the folder or the code.
 *
 * @param {string} projectId
 * @param {string} key
 */
export function requestSummary(projectId, key) {
  const { origin } = requireSafeAddress(SERVICE_ADDRESS);
  return fetch(
    `${origin}/v1/projects/${projectId}/summary`,
    {
      headers: { authorization: `Bearer ${key}` },
      redirect: "error",
      signal: AbortSignal.timeout(LONGEST_WAIT),
    },
  );
}

/**
 * Looks for a link file in the folder and every one above.
 *
 * @param {string} folder
 * @returns {Promise<string | null>}
 */
export async function findProjectId(folder) {
  const linkedId = await readFirstLine(
    path.join(folder, LINK_FILE_NAME),
  );
  if (linkedId && isProjectId(linkedId)) return linkedId;
  const parentFolder = path.dirname(folder);
  return parentFolder === folder
    ? null
    : findProjectId(parentFolder);
}

/** @param {string} file */
export async function readFirstLine(file) {
  try {
    const content = await readFile(file, "utf8");
    return content.split("\n", 1)[0]?.trim() || null;
  } catch {
    return null;
  }
}
