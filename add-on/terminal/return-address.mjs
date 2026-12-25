import { once } from "node:events";
import { createServer } from "node:http";
import { createInterface } from "node:readline";

import { createReturnPage } from "./return-page.mjs";

const RETURN_PATH = "/signed-in";

/**
 * @typedef {object} Expected
 * @property {string} address
 * @property {string} state
 * @property {string} issuer
 */

/**
 * A small web server that only this computer can reach. The
 * browser comes back to it after the person has decided.
 */
export async function openReceiver() {
  const server = createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } =
    /** @type {import("node:net").AddressInfo} */ (
      server.address()
    );
  return {
    server,
    address: `http://127.0.0.1:${port}${RETURN_PATH}`,
    close: () => {
      server.close();
      server.closeAllConnections();
    },
  };
}

/**
 * Waits for the browser, or for an address that the person
 * pastes. An answer to another sign-in is never used, and
 * the waiting goes on.
 *
 * @param {import("node:http").Server} server
 * @param {Expected} expected
 * @param {number} longestWait
 * @returns {Promise<string>}
 */
export async function waitForCode(
  server,
  expected,
  longestWait,
) {
  const pastedLines = createInterface({
    input: process.stdin,
  });
  let timer;
  try {
    return await new Promise((resolve, reject) => {
      timer = setTimeout(
        () =>
          reject(
            new Error(
              "Nobody answered in the browser. Run oncetold login again when you are ready.",
            ),
          ),
        longestWait,
      );
      const settle = ({ code, refusal }) => {
        if (code) resolve(code);
        else if (refusal) reject(new Error(refusal));
      };
      server.on("request", (request, response) => {
        const answer = readReturnAddress(
          request.url ?? "",
          expected,
        );
        response.writeHead(answer.problem ? 400 : 200, {
          "content-type": "text/html; charset=utf-8",
          "content-security-policy":
            "default-src 'none'; style-src 'unsafe-inline'",
          "referrer-policy": "no-referrer",
          connection: "close",
        });
        response.end(createReturnPage(answer), () =>
          settle(answer),
        );
      });
      pastedLines.on("line", (line) => {
        if (!line.trim()) return;
        const answer = readReturnAddress(
          line.trim(),
          expected,
        );
        if (answer.problem) console.error(answer.problem);
        settle(answer);
      });
    });
  } finally {
    clearTimeout(timer);
    pastedLines.close();
  }
}

/**
 * Takes the code out of the address, but only when it
 * answers the sign-in that was started here.
 *
 * @param {string} text
 * @param {Expected} expected
 * @returns {{ code?: string, refusal?: string, problem?: string }}
 */
function readReturnAddress(text, expected) {
  const url = URL.canParse(text, expected.address)
    ? new URL(text, expected.address)
    : null;
  if (
    !url ||
    `${url.origin}${url.pathname}` !== expected.address
  ) {
    return {
      problem: `This isn't the address that the sign-in ends on. It starts with ${expected.address}`,
    };
  }
  const answer = url.searchParams;
  if (
    answer.get("state") !== expected.state ||
    answer.get("iss") !== expected.issuer
  ) {
    return {
      problem:
        "This answer belongs to another sign-in, so it wasn't used.",
    };
  }
  const code = answer.get("code");
  return code
    ? { code }
    : {
        refusal:
          "You didn't allow access, so nothing has changed.",
      };
}
