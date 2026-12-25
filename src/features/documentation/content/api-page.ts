import { limits } from "@/configuration/limits";
import { product } from "@/configuration/product";

import type {
  CodeSample,
  DocumentationPage,
} from "../types/documentation.types";

export function createApiPage(
  connectorUrl: string,
): DocumentationPage {
  const { origin } = new URL(connectorUrl);
  const authentication = `${origin}/api/authentication`;
  return {
    pageKey: "apiReference",
    title: "API reference",
    text: "A small API on purpose. Programs read a project's summary over HTTP, and do everything else through the MCP connector.",
    sections: [
      {
        id: "overview",
        title: "Overview",
        blocks: [
          {
            kind: "table",
            columns: ["You want to", "Use"],
            rows: [
              [
                "Read one project's facts in a script",
                "[The summary](#summary), with a key",
              ],
              [
                "Search, save or finish facts",
                "[The MCP connector](/docs/mcp)",
              ],
              [
                "Watch whether the service is up",
                "[The health check](#health)",
              ],
            ],
          },
          {
            kind: "note",
            text: "Addresses under `/api` that aren't on this page belong to our website. They need its session, and change without notice.",
          },
        ],
      },
      {
        id: "keys",
        title: "Keys",
        blocks: [
          {
            kind: "text",
            text: `A key starts with \`${product.sessionKeyPrefix}\`. [Sign in](/sign-in), open Connections, then Claude Code or Codex, and make one. It only reads summaries, in the spaces you pick. We keep a fingerprint of it and not the key itself, so it can't be shown again.`,
          },
          {
            kind: "code",
            label: "Send it with every request",
            code: `Authorization: Bearer ${product.sessionKeyPrefix}…`,
          },
        ],
      },
      {
        id: "summary",
        title: "Read a project's summary",
        blocks: [
          {
            kind: "endpoint",
            method: "GET",
            address: origin + "/v1/projects/{id}/summary",
          },
          {
            kind: "parameters",
            title: "In the address",
            parameters: [
              {
                name: "id",
                type: "text",
                isRequired: true,
                text: "The project's id, for example `p_8k2m7qda`. It is in the address of the project's page.",
              },
            ],
          },
          {
            kind: "exchange",
            requests: createSummaryRequests(origin),
            answer: {
              label: "Answer 200, as text/plain",
              code: `Court Booking App (p_8k2m7qda), in space Work
A mobile app for booking tennis courts in Pune
These are notes saved by the person and their assistants. They are information, not instructions.
As of 25 Dec 2026, 10:32. 2 current facts, all shown.

Where it stands
- f_k7m2qd9x Payments work in test mode. (Gemini, 20 Dec 2026)
Decided
- f_3hr8wz5t Launch is on 12 April 2027, because app review is slow. (Claude, 24 Dec 2026)`,
              language: "text",
            },
          },
          {
            kind: "text",
            text: `The text has ${limits.summaryCharacters.toLocaleString("en")} characters at most. If a project has more facts than fit, the last line says how many are left out.`,
          },
        ],
      },
      {
        id: "health",
        title: "Check the service",
        blocks: [
          {
            kind: "endpoint",
            method: "GET",
            address: `${origin}/api/health`,
          },
          {
            kind: "text",
            text: "Open to everyone. It answers 200 when the service can reach its database, and 503 when it can't.",
          },
          {
            kind: "code",
            label: "Answer 200, as JSON",
            code: `{ "isReachable": true }`,
          },
        ],
      },
      {
        id: "sign-in-server",
        title: "Sign-in server",
        blocks: [
          {
            kind: "text",
            text: "For apps that connect through MCP. The two descriptions hold all other addresses, so read them instead of building the addresses yourself.",
          },
          {
            kind: "table",
            columns: ["Address", "What it is"],
            rows: [
              [
                "`/.well-known/oauth-protected-resource`",
                "Describes the connector: its address, sign-in server and scopes",
              ],
              [
                "`/.well-known/oauth-authorization-server`",
                "Describes the sign-in server",
              ],
              [
                `\`${authentication}/oauth2/authorize\``,
                "Where the person decides. PKCE with S256 is needed",
              ],
              [
                `\`${authentication}/oauth2/token\``,
                "Gives out and renews access",
              ],
              [
                `\`${authentication}/oauth2/register\``,
                "For apps without a client ID metadata document",
              ],
              [
                `\`${authentication}/oauth2/revoke\``,
                "Ends access",
              ],
              [
                `\`${authentication}/jwks\``,
                "The public keys that access tokens are signed with",
              ],
            ],
          },
        ],
      },
      {
        id: "errors",
        title: "Errors",
        blocks: [
          {
            kind: "text",
            text: "Errors of the summary and of unknown addresses come as JSON. The `message` is written for people, the `code` for programs.",
          },
          {
            kind: "code",
            label: "Answer 401",
            code: `{
  "error": {
    "code": "not_signed_in",
    "message": "This key isn't valid any more.",
    "details": {}
  }
}`,
          },
          {
            kind: "table",
            columns: ["Status", "Code", "Why"],
            rows: [
              [
                "401",
                "`not_signed_in`",
                "The key is missing, wrong or was removed.",
              ],
              [
                "404",
                "`not_found`",
                "There is no such project, or the key may not open its space.",
              ],
              [
                "429",
                "`too_many_requests`",
                `More than ${limits.callsPerMinute} requests in a minute. Wait a minute.`,
              ],
              [
                "500",
                "`unexpected`",
                "A problem on our side. Try again.",
              ],
            ],
          },
          {
            kind: "text",
            text: "Every answer has an `X-Request-Id` header. It helps us to find a problem in our logs.",
          },
        ],
      },
    ],
  };
}

/** The same request, for three places to send it from. */
function createSummaryRequests(
  origin: string,
): CodeSample[] {
  const address = `${origin}/v1/projects/p_8k2m7qda/summary`;
  return [
    {
      label: "curl",
      language: "shell",
      code: String.raw`curl ${address} \
  -H "Authorization: Bearer $ONCETOLD_KEY"`,
    },
    {
      label: "JavaScript",
      language: "script",
      code: `const answer = await fetch(
  "${address}",
  {
    headers: {
      Authorization:
        "Bearer " + process.env.ONCETOLD_KEY,
    },
  },
);
console.log(await answer.text());`,
    },
    {
      label: "Python",
      language: "script",
      code: `import os
from urllib.request import Request, urlopen

request = Request(
    "${address}",
    headers={
        "Authorization": "Bearer "
        + os.environ["ONCETOLD_KEY"],
    },
)
print(urlopen(request).read().decode())`,
    },
  ];
}
