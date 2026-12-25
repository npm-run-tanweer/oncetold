import { requireSafeAddress } from "../claude-code/service.mjs";

/** In milliseconds. The service itself gives up sooner. */
const LONGEST_WAIT = 20_000;

/**
 * Asks the service for something. A redirect is refused,
 * because it could take a sign-in to another address.
 *
 * @param {string} text
 * @param {RequestInit} [options]
 */
export async function sendRequest(text, options) {
  const address = requireSafeAddress(text);
  try {
    const response = await fetch(address, {
      ...options,
      redirect: "error",
      signal: AbortSignal.timeout(LONGEST_WAIT),
    });
    return {
      isAccepted: response.ok,
      status: response.status,
      body: await response.text(),
    };
  } catch {
    throw new Error(
      `${address.origin} didn't answer. Check your connection and try again.`,
    );
  }
}

/**
 * Reads an answer that should be JSON. A proxy in between
 * may send a page of its own, which counts as no answer.
 *
 * @param {string} body
 */
export function readJson(body) {
  try {
    return new Object(JSON.parse(body));
  } catch {
    return {};
  }
}
