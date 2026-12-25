import type { ServiceDetails } from "@/configuration/environment";
import { factKinds } from "@/configuration/fact-kinds";
import { limits } from "@/configuration/limits";
import { product } from "@/configuration/product";

import type {
  DocumentationPage,
  DocumentationPath,
} from "../types/documentation.types";

export function createStartPage(
  details: Pick<ServiceDetails, "connectorUrl" | "addOn">,
): DocumentationPage {
  return {
    pageKey: "documentation",
    title: "Start here",
    text: "From nothing to two assistants that know the same project. Pick where you work most.",
    sections: [
      {
        id: "quick-start",
        title: "Quick start",
        blocks: [
          {
            kind: "paths",
            label: "Where you work most",
            paths: createPaths(details),
          },
          {
            kind: "note",
            text: "If an assistant doesn't look by itself, say “check Oncetold”. [How it works](/how-it-works) has a line for its settings that makes this a habit.",
          },
        ],
      },
      {
        id: "look-further",
        title: "Look further",
        blocks: [{ kind: "pages" }],
      },
      {
        id: "ideas",
        title: "Five ideas",
        blocks: [
          {
            kind: "terms",
            terms: [
              {
                name: "Space",
                text: "A part of your life that stays separate, like Work or Personal. Facts are shared inside a space and never between two of them.",
              },
              {
                name: "Project",
                text: "Something you work on, with a name, a short description and nicknames. It belongs to one space.",
              },
              {
                name: "Fact",
                text: `One sentence of up to ${limits.factCharacters} characters that makes sense on its own. It has a kind, a source and a date.`,
              },
              {
                name: "Connection",
                text: "One assistant with access. For each space, you decide whether it may read, or read and save.",
              },
              {
                name: "Summary",
                text: "The current facts of a project as one short text. Assistants read this. It is put together by fixed rules each time, and never by an AI.",
              },
            ],
          },
        ],
      },
      {
        id: "kinds",
        title: "Kinds of facts",
        blocks: [
          {
            kind: "table",
            columns: ["Kind", "What it holds"],
            rows: Object.values(factKinds).map(
              ({ name, explanation }) => [
                name,
                explanation,
              ],
            ),
          },
        ],
      },
      {
        id: "who-can-do-what",
        title: "Who can do what",
        blocks: [
          {
            kind: "table",
            columns: ["", "An assistant", "You"],
            rows: [
              ["Read facts", "In spaces you opened", "Yes"],
              [
                "Save and replace facts",
                "Where you allowed it",
                "Yes",
              ],
              [
                "Finish facts",
                "Where you allowed it",
                "Yes",
              ],
              [
                "Create a project",
                "Where you allowed it",
                "Yes",
              ],
              ["Undo a change", "No", "Yes"],
              ["Move a project", "No", "Yes"],
              ["Delete anything", "No", "Yes"],
            ],
          },
        ],
      },
      {
        id: "limits",
        title: "Limits",
        blocks: [
          {
            kind: "table",
            columns: ["What", "How much"],
            rows: [
              [
                "Length of a fact",
                `${limits.factCharacters} characters`,
              ],
              [
                "Facts in one save",
                String(limits.factsPerSave),
              ],
              [
                "Facts in a space",
                limits.factsPerSpace.toLocaleString("en"),
              ],
              ["Spaces", String(limits.spacesPerPerson)],
              [
                "Projects in a space",
                String(limits.projectsPerSpace),
              ],
              [
                "Length of a summary",
                `${limits.summaryCharacters.toLocaleString("en")} characters`,
              ],
              [
                "Calls of one assistant",
                `${limits.callsPerMinute} a minute`,
              ],
              [
                "Changes to facts by one assistant",
                `${limits.factChangesPerHour} an hour`,
              ],
            ],
          },
        ],
      },
      {
        id: "problems",
        title: "When something doesn't work",
        blocks: [
          {
            kind: "terms",
            terms: [
              {
                name: "The assistant says it has no such tool",
                text: "Check that the connector is switched on for this chat. ChatGPT and Gemini want you to type @ and pick it first.",
              },
              {
                name: "It asks which project you mean",
                text: "Two projects have similar names. Answer once, or give the project a nickname on its page.",
              },
              {
                name: "A fact wasn't saved",
                text: "The assistant is told why. The usual reasons are a secret in the text, or a space that it may only read.",
              },
              {
                name: "It uses an old date",
                text: "It may be using its own memory. Tell it to trust Oncetold, and look at the project's history to see what changed when.",
              },
              {
                name: "Nothing works at all",
                text: "Look at the [status page](/status). Your chats go on without us in any case.",
              },
            ],
          },
        ],
      },
    ],
  };
}

function createPaths({
  connectorUrl,
  addOn,
}: Pick<
  ServiceDetails,
  "connectorUrl" | "addOn"
>): DocumentationPath[] {
  const { serverName } = product;
  const account = {
    title: "Create your account",
    text: "[Sign in](/sign-in) with your email address and the six-digit code we send you. You get a first space, called Personal.",
  };
  return [
    {
      name: "In a chat app",
      steps: [
        account,
        {
          title: "Connect a first assistant",
          text: "Open the [guide for yours](/assistants) and paste this address where it says so. A page of ours then asks which spaces it may open.",
          code: connectorUrl,
        },
        {
          title: "Connect a second one",
          text: "The address is the same. Only the place to paste it is different.",
        },
        {
          title: "Tell the first one about a project",
          text: "For example: “I'm building an app for booking tennis courts in Pune. Save that as a new project.”",
        },
        {
          title: "Ask the second one",
          text: "Open a new chat there and ask: “What do you know about my projects?”",
        },
      ],
    },
    {
      name: "In a coding tool",
      steps: [
        account,
        {
          title: "Add the connector",
          text: "This is for Claude Code, and [Codex](/assistants/codex) has a command like it. Run it in a terminal.",
          code: `claude mcp add --transport http ${serverName} --scope user ${connectorUrl}`,
        },
        {
          title: "Sign in",
          text: `Type this in Claude Code and choose ${serverName}. Your browser opens, and you pick the spaces.`,
          code: "/mcp",
        },
        {
          title: "Tell it something",
          text: "For example: “We decided on Postgres. Save that.” Every other assistant can read it from then on.",
        },
      ],
    },
    ...(addOn
      ? [
          {
            name: "In the terminal",
            steps: [
              account,
              {
                title: "Install the tool",
                text: "It needs Node.js 20.12 or later.",
                code: addOn.installCommand,
              },
              {
                title: "Sign in",
                text: "Your browser opens, and you pick the spaces that this terminal may open.",
                code: "oncetold login",
              },
              {
                title: "Create a project",
                text: "One line about it helps your assistants to find it.",
                code: 'oncetold new "Court Booking App" --description "An app for booking tennis courts"',
              },
              {
                title: "Save a first fact",
                text: "Then ask any connected assistant what it knows about the project. [All commands](/docs/cli)",
                code: 'oncetold tell "Launch is on 12 April." --project "Court Booking App"',
              },
            ],
          },
        ]
      : []),
  ];
}
