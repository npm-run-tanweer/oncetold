import { once } from "node:events";
import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";
import type { AddressInfo } from "node:net";
import { buffer } from "node:stream/consumers";

import {
  createTestApplication,
  type TestApplication,
} from "@/test-support/test-application";
import { TestBrowser } from "@/test-support/test-browser";

export interface RunningService {
  address: string;
  test: TestApplication;
  /** The paths that were asked for, in order. */
  paths: string[];
  /** Changes what the connector answers, when set. */
  rewriteAnswer: ((body: string) => string) | null;
  openBrowser: () => TestBrowser;
  stop: () => Promise<void>;
}

/** The real service, on a port of this computer. */
export async function startService(): Promise<RunningService> {
  const server = createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address() as AddressInfo;
  const address = `http://127.0.0.1:${port}`;
  const test = await createTestApplication({
    applicationUrl: address,
    connectorUrl: `${address}/mcp`,
  });
  const service: RunningService = {
    address,
    test,
    paths: [],
    rewriteAnswer: null,
    openBrowser: () =>
      new TestBrowser(
        test.application,
        address,
        test.emails,
      ),
    stop: async () => {
      server.close();
      server.closeAllConnections();
      await test.close();
    },
  };
  server.on("request", (request, response) => {
    void passOn(service, request, response);
  });
  return service;
}

async function passOn(
  service: RunningService,
  request: IncomingMessage,
  response: ServerResponse,
): Promise<void> {
  const url = new URL(request.url ?? "/", service.address);
  service.paths.push(url.pathname);
  const answer = await service.test.application.answer(
    new Request(url, {
      method: request.method,
      headers: Object.entries(request.headers).map(
        ([name, value]): [string, string] => [
          name,
          String(value),
        ],
      ),
      body:
        request.method === "GET"
          ? undefined
          : await buffer(request),
    }),
  );
  const body = await answer.text();
  response.writeHead(
    answer.status,
    Object.fromEntries(answer.headers),
  );
  response.end(
    url.pathname === "/mcp" && service.rewriteAnswer
      ? service.rewriteAnswer(body)
      : body,
  );
}
