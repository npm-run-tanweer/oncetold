import {
  createServer,
  type IncomingMessage,
} from "node:http";
import type { AddressInfo } from "node:net";

export const GOOD_KEY = `otk_${"a".repeat(43)}`;
export const FACTS = [
  "Court Booking App, in space Work",
  "As of 25 Dec 2026, 03:53. 1 current fact, all shown.",
  "",
  "Decided",
  "- Launch is on 12 April 2027. (ChatGPT, 24 Dec 2026)",
].join("\n");

/** Each of these ids gets another answer. */
export const PROJECT_IDS = {
  known: "p_8k2m7qda",
  deleted: "p_zzzzzzzz",
  broken: "p_brkn2222",
  silent: "p_wwwwwwww",
  elsewhere: "p_xxxxxxxx",
};

/** Answers like the service and remembers what was asked. */
export async function startStandInService() {
  const requests: IncomingMessage[] = [];
  const server = createServer((request, response) => {
    requests.push(request);
    const projectId = request.url?.split("/", 4)[3];
    if (projectId === PROJECT_IDS.silent) return;
    if (projectId === PROJECT_IDS.elsewhere) {
      response.writeHead(302, { location: "/stolen" });
    } else if (
      request.headers.authorization !== `Bearer ${GOOD_KEY}`
    ) {
      response.writeHead(401);
    } else if (projectId === PROJECT_IDS.known) {
      response.write(FACTS);
    } else {
      response.writeHead(
        projectId === PROJECT_IDS.broken ? 500 : 404,
      );
    }
    response.end();
  });
  await new Promise<void>((resolve) =>
    server.listen(0, "127.0.0.1", resolve),
  );
  const { port } = server.address() as AddressInfo;
  return {
    address: `http://127.0.0.1:${port}`,
    requests,
    stop: () => {
      server.closeAllConnections();
      server.close();
    },
  };
}
