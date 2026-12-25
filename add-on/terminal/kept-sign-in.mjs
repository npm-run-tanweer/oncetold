import {
  mkdir,
  readFile,
  rename,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { setTimeout as wait } from "node:timers/promises";

import { readJson, sendRequest } from "./requests.mjs";

const OWN_FOLDER = path.join(homedir(), ".oncetold");
const SIGN_IN_FILE = path.join(OWN_FOLDER, "sign-in.json");
const LOCK_FILE = path.join(OWN_FOLDER, "sign-in.lock");

const FOLDER_ONLY_FOR_THE_PERSON = 0o700;
const FILE_ONLY_FOR_THE_PERSON = 0o600;

/** In milliseconds. */
const PAUSE_BETWEEN_TRIES = 50;
/** Longer than one request can take. */
const OLDEST_LOCK = 30_000;
const LONGEST_WAIT = 60_000;
const SECOND = 1000;

export const NOT_SIGNED_IN =
  "You aren't signed in on this computer. Run: oncetold login";
export const SIGN_IN_ENDED =
  "Your sign-in on this computer has ended, or it was disconnected on the website. Run: oncetold login";

/**
 * @typedef {object} SignIn
 * @property {string} address Where the service runs.
 * @property {string} connectorAddress
 * @property {string} tokenAddress
 * @property {string} revocationAddress
 * @property {string} clientId
 * @property {string} terminalName
 * @property {string} accessToken
 * @property {string} refreshToken
 * @property {number} expiresAt
 */

/** @returns {Promise<SignIn | null>} */
export async function readSignIn() {
  try {
    const content = await readFile(SIGN_IN_FILE, "utf8");
    const signIn = readJson(content);
    return signIn.accessToken ? signIn : null;
  } catch {
    return null;
  }
}

export async function requireSignIn() {
  const signIn = await readSignIn();
  if (!signIn) throw new Error(NOT_SIGNED_IN);
  return signIn;
}

/** @param {SignIn} signIn */
export function keepSignIn(signIn) {
  return holdLock(() => writeSignIn(signIn));
}

export function forgetSignIn() {
  return holdLock(() => rm(SIGN_IN_FILE, { force: true }));
}

/**
 * Gets new access. It works once, so commands that run at
 * the same time take turns, and the later ones use what
 * the first one got.
 *
 * @param {SignIn} oldSignIn
 */
export function renewSignIn(oldSignIn) {
  return holdLock(async () => {
    const signIn = await requireSignIn();
    if (signIn.accessToken !== oldSignIn.accessToken) {
      return signIn;
    }
    const answer = await requestTokens(
      signIn.tokenAddress,
      {
        grant_type: "refresh_token",
        refresh_token: signIn.refreshToken,
        client_id: signIn.clientId,
        resource: signIn.connectorAddress,
      },
    );
    if (!answer.tokens) {
      throw new Error(
        answer.isRefused
          ? SIGN_IN_ENDED
          : `${signIn.address} isn't available right now. Try again in a minute.`,
      );
    }
    const renewedSignIn = { ...signIn, ...answer.tokens };
    await writeSignIn(renewedSignIn);
    return renewedSignIn;
  });
}

/**
 * @param {string} address
 * @param {Record<string, string>} fields
 */
export async function requestTokens(address, fields) {
  const { isAccepted, status, body } = await sendRequest(
    address,
    {
      method: "POST",
      body: new URLSearchParams(fields),
    },
  );
  const answer = readJson(body);
  const isComplete =
    isAccepted &&
    typeof answer.access_token === "string" &&
    typeof answer.refresh_token === "string";
  return {
    isRefused: status === 400 || status === 401,
    tokens: isComplete
      ? {
          accessToken: answer.access_token,
          refreshToken: answer.refresh_token,
          expiresAt:
            Date.now() + Number(answer.expires_in) * SECOND,
        }
      : null,
  };
}

/**
 * The file is replaced in one step, so that no other
 * command ever reads half of it.
 *
 * @param {SignIn} signIn
 */
async function writeSignIn(signIn) {
  const newFile = `${SIGN_IN_FILE}.new`;
  await writeFile(
    newFile,
    `${JSON.stringify(signIn, null, 2)}\n`,
    { mode: FILE_ONLY_FOR_THE_PERSON },
  );
  await rename(newFile, SIGN_IN_FILE);
}

/**
 * Lets one command at a time change the sign-in.
 *
 * @template Result
 * @param {() => Promise<Result>} work
 */
async function holdLock(work) {
  await createOwnFolder();
  const giveUpAt = Date.now() + LONGEST_WAIT;
  while (!(await takeLock())) {
    if (Date.now() > giveUpAt) {
      throw new Error(
        `Another oncetold command doesn't finish. Stop it, delete ${LOCK_FILE} and try again.`,
      );
    }
    await wait(PAUSE_BETWEEN_TRIES);
  }
  try {
    return await work();
  } finally {
    await rm(LOCK_FILE, { force: true });
  }
}

async function createOwnFolder() {
  try {
    await mkdir(OWN_FOLDER, {
      recursive: true,
      mode: FOLDER_ONLY_FOR_THE_PERSON,
    });
  } catch {
    throw new Error(
      `The folder ${OWN_FOLDER} can't be created. If there is a file with that name, your home folder was linked to a project. Delete the file and try again.`,
    );
  }
}

/**
 * ponytail: two commands could both clear an old lock and
 * then both renew. The service accepts a repeated renewal
 * for a minute, so nothing is lost.
 */
async function takeLock() {
  try {
    await writeFile(LOCK_FILE, "", { flag: "wx" });
    return true;
  } catch {
    // Windows also refuses while the file is being deleted.
    if (await isLockForgotten()) {
      await rm(LOCK_FILE, { force: true });
    }
    return false;
  }
}

/** True when the command that took it was stopped. */
async function isLockForgotten() {
  try {
    const { mtimeMs } = await stat(LOCK_FILE);
    return Date.now() - mtimeMs > OLDEST_LOCK;
  } catch {
    return false;
  }
}
