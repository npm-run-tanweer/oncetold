import {
  renewSignIn,
  requireSignIn,
  SIGN_IN_ENDED,
} from "./kept-sign-in.mjs";
import { readJson, sendRequest } from "./requests.mjs";

const PROTOCOL_VERSION = "2025-06-18";
const EVENT_DATA = /^data: ?(\{.*)$/m;
const NO_ACCESS = 401;
/** Renews a little early, in milliseconds. */
const EARLY = 30_000;

/**
 * Uses one of the service's tools, the same ones that the
 * assistants use.
 *
 * @param {string} tool
 * @param {Record<string, unknown>} input
 * @returns {Promise<{ content: { text: string }[], isError?: boolean }>}
 */
export async function callTool(tool, input) {
  let signIn = await requireSignIn();
  if (signIn.expiresAt < Date.now() + EARLY) {
    signIn = await renewSignIn(signIn);
  }
  let answer = await sendCall(signIn, tool, input);
  if (answer.status === NO_ACCESS) {
    signIn = await renewSignIn(signIn);
    answer = await sendCall(signIn, tool, input);
  }
  if (answer.status === NO_ACCESS) {
    throw new Error(SIGN_IN_ENDED);
  }

  const [, eventData] = EVENT_DATA.exec(answer.body) ?? [];
  const { result, error } = readJson(
    eventData ?? answer.body,
  );
  if (!Array.isArray(result?.content)) {
    throw new TypeError(
      error?.message ??
        `${signIn.address} isn't available right now. Try again in a minute.`,
    );
  }
  return result;
}

/**
 * @param {import("./kept-sign-in.mjs").SignIn} signIn
 * @param {string} tool
 * @param {Record<string, unknown>} input
 */
function sendCall(signIn, tool, input) {
  return sendRequest(signIn.connectorAddress, {
    method: "POST",
    headers: {
      authorization: `Bearer ${signIn.accessToken}`,
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      "mcp-protocol-version": PROTOCOL_VERSION,
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: { name: tool, arguments: input },
    }),
  });
}
