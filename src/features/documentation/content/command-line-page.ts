import type { ServiceDetails } from "@/configuration/environment";
import { factKinds } from "@/configuration/fact-kinds";
import { limits } from "@/configuration/limits";
import { product } from "@/configuration/product";

import type { DocumentationPage } from "../types/documentation.types";

const PLUGIN_NAME = `${product.serverName}@${product.serverName}`;

export function createCommandLinePage({
  addOn,
}: Pick<ServiceDetails, "addOn">): DocumentationPage {
  const { linkFileName, sessionKeyPrefix } = product;
  return {
    pageKey: "commandLine",
    title: "Command line",
    text: "Read and save facts from your terminal, from a script, or from any program that can run a command.",
    sections: [
      {
        id: "try",
        title: "Try it here",
        blocks: [{ kind: "practice" }],
      },
      {
        id: "install",
        title: "Install",
        blocks: [
          {
            kind: "text",
            text: "You need Node.js 20.12 or later, on Windows, macOS or Linux. The tool brings no other packages with it.",
          },
          ...(addOn
            ? [
                {
                  kind: "code" as const,
                  label: "In a terminal",
                  code: addOn.installCommand,
                },
                {
                  kind: "text" as const,
                  text: `Or run it without installing: \`${addOn.command} show\`.`,
                },
              ]
            : [
                {
                  kind: "note" as const,
                  text: "The tool isn't published yet. The command to install it will be here on the day it is.",
                },
              ]),
        ],
      },
      {
        id: "sign-in",
        title: "Sign in",
        blocks: [
          {
            kind: "terminal",
            lines: [
              { kind: "command", text: "oncetold login" },
              {
                kind: "answer",
                text: "Sign in and pick what this terminal may open:",
              },
              {
                kind: "answer",
                text: "Signed in. The website lists this terminal as “Terminal on studio”. Try: oncetold show",
              },
            ],
          },
          {
            kind: "text",
            text: "Your browser opens. For each space, you pick whether this terminal may read, or read and save. It then shows up under Connections, where you can change or end its access at any time.",
          },
          {
            kind: "text",
            text: "No browser on that computer, for example over SSH? Open the printed address on another one. It ends on a page that doesn't load. Copy the address of that page and paste it into the terminal.",
          },
        ],
      },
      {
        id: "read",
        title: "Read",
        blocks: [
          {
            kind: "terminal",
            lines: [
              {
                kind: "command",
                text: 'oncetold show "Court Booking App"',
              },
              {
                kind: "answer",
                text: "Court Booking App (p_3nr4v3pn), in space Work\nA mobile app for booking tennis courts in Pune\n\nWhere it stands\n- f_vru7b6xa Payments work in test mode. (Gemini, 20 Dec 2026)\nDecided\n- f_9yj8kx4u Launch is on 12 April 2027, because app review is slow. (ChatGPT, 24 Dec 2026, pinned)\nStill open\n- f_wpq5tncv Choose a provider for refunds. (Grok, 22 Dec 2026)",
              },
              {
                kind: "command",
                text: "oncetold find refunds",
              },
              {
                kind: "answer",
                text: "1 fact found in the project Court Booking App, 1 shown.\n- f_wpq5tncv Choose a provider for refunds. (Grok, 22 Dec 2026)",
              },
            ],
          },
          {
            kind: "text",
            text: "Without a name, `show` prints the project of this folder. If the folder isn't linked, it lists your spaces and projects. A nickname or an id works as well as the full name.",
          },
        ],
      },
      {
        id: "save",
        title: "Save",
        blocks: [
          {
            kind: "terminal",
            lines: [
              {
                kind: "command",
                text: 'oncetold tell "Launch moved to 3 May." --kind decision --replaces f_9yj8kx4u',
              },
              {
                kind: "answer",
                text: "Saved as f_3hr8wz5t. It replaces f_9yj8kx4u.",
              },
              {
                kind: "command",
                text: "oncetold done f_wpq5tncv",
              },
              {
                kind: "answer",
                text: 'f_wpq5tncv is finished: "Choose a provider for refunds."',
              },
              {
                kind: "command",
                text: "cat decisions.txt | oncetold tell --kind decision",
              },
              {
                kind: "answer",
                text: "1. Saved as f_zjpnp7t7.\n2. Saved as f_muh5wrfu.",
              },
            ],
          },
          {
            kind: "text",
            text: `A fact is one sentence of up to ${limits.factCharacters} characters. When something is piped in, every line becomes a fact of its own. A line with a password or a key in it is refused, and the others are saved.`,
          },
          {
            kind: "table",
            columns: ["Kind", "What it holds"],
            rows: Object.entries(factKinds).map(
              ([kind, { explanation }]) => [
                `\`${kind}\``,
                explanation,
              ],
            ),
          },
        ],
      },
      {
        id: "link",
        title: "Link a folder",
        blocks: [
          {
            kind: "terminal",
            lines: [
              {
                kind: "command",
                text: 'oncetold link "Court Booking App"',
              },
              {
                kind: "answer",
                text: "This folder is linked to Court Booking App (p_3nr4v3pn).",
              },
            ],
          },
          {
            kind: "text",
            text: `From then on, \`show\`, \`find\` and \`tell\` mean this project when you are in the folder, or in any folder inside it. The link is a file called \`${linkFileName}\` that holds the project's id and nothing secret, so a team can keep it in Git.`,
          },
        ],
      },
      {
        id: "scripts",
        title: "In scripts",
        blocks: [
          {
            kind: "code",
            label:
              "Note every release, and stop if that fails",
            code: `git describe --tags | xargs -I {} \\\n  oncetold tell "Version {} is live." --project "Court app" || exit 1`,
            language: "shell",
          },
          {
            kind: "text",
            text: "A command that did what you asked ends with exit code 0, and any other with 1. Answers go to the normal output and problems to the error output. With `--json`, you get the answer as JSON. Colours are only used in a terminal, and never when `NO_COLOR` is set.",
          },
        ],
      },
      {
        id: "coding-tools",
        title: "Start coding tools with the facts",
        blocks: [
          {
            kind: "text",
            text: `Claude Code and Codex can load a linked project's facts before your first question. This part uses a key of its own that can only read. [Sign in](/sign-in), open Connections, then Claude Code or Codex, and make one. It starts with \`${sessionKeyPrefix}\` and is shown once.`,
          },
          ...(addOn
            ? [
                {
                  kind: "paths" as const,
                  label: "Coding tool",
                  paths: [
                    {
                      name: "Claude Code",
                      steps: [
                        {
                          title: "Add the plugin",
                          text: "In a terminal. The first command names the place, the second installs from it.",
                          code: `claude plugin marketplace add ${addOn.marketplace}`,
                        },
                        {
                          title: "Install it",
                          text: "It has the same name as the connector.",
                          code: `claude plugin install ${PLUGIN_NAME}`,
                        },
                        {
                          title: "Paste the key",
                          text: "Type this in Claude Code. It keeps the key with its other secrets.",
                          code: `/plugin configure ${PLUGIN_NAME}`,
                        },
                      ],
                    },
                    {
                      name: "Codex",
                      steps: [
                        {
                          title: "Set it up",
                          text: "In a terminal. It asks for the key, and what you paste stays hidden.",
                          code: `${addOn.command} codex`,
                        },
                        {
                          title: "Trust it once",
                          text: "Codex runs nothing new without your word. Type this in Codex and trust the new hook.",
                          code: "/hooks",
                        },
                      ],
                    },
                  ],
                },
              ]
            : []),
          {
            kind: "text",
            text: "It waits three seconds at most, so a session always starts. If the facts don't load, you see a short message, and your assistant can still look them up.",
          },
        ],
      },
      {
        id: "commands",
        title: "All commands",
        blocks: [
          {
            kind: "table",
            columns: ["Command", "What it does"],
            rows: [
              [
                "`login`",
                "Signs in with your browser. `--address` names a copy of the service that you run.",
              ],
              [
                "`status`",
                "Shows where you are signed in, and the spaces and projects that are open.",
              ],
              [
                "`logout`",
                "Forgets the sign-in on this computer.",
              ],
              [
                "`show [project]`",
                "Shows what is true about a project now.",
              ],
              [
                "`find <words>`",
                "Searches the saved facts. `--history` adds finished and replaced ones.",
              ],
              [
                '`tell "<fact>"`',
                "Saves a fact. `--kind`, `--replaces <fact id>`, and `--about-me` for one about you.",
              ],
              [
                "`done <fact id>`",
                "Marks one or more facts as finished.",
              ],
              [
                '`new "<name>"`',
                "Creates a project. `--description` says in one line what it is.",
              ],
              [
                "`link [project]`",
                "Links this folder to a project.",
              ],
              [
                "`codex`",
                "Loads a linked project's facts when Codex starts. `codex --remove` undoes that.",
              ],
              [
                "`help`",
                "Lists all of this in your terminal.",
              ],
            ],
          },
          {
            kind: "text",
            text: "`--project <name>` and `--space <name>` pick another place than the linked folder. `--json` works with every command that reads or saves.",
          },
        ],
      },
      {
        id: "what-it-keeps",
        title: "What it keeps and sends",
        blocks: [
          {
            kind: "terms",
            terms: [
              {
                name: "On your computer",
                text: "The sign-in, in the folder `.oncetold` in your home folder, readable only by you. `logout` deletes it.",
              },
              {
                name: "To Oncetold",
                text: "What you type, and the id of the linked project. Nothing about the folder or your code.",
              },
              {
                name: "To anyone else",
                text: "Nothing. The tool only talks to the address that you signed in to.",
              },
            ],
          },
        ],
      },
    ],
  };
}
