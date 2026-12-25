import { bold, dim, violet } from "./print.mjs";

/** @type {{ title: string, entries: [string, string][] }[]} */
const GROUPS = [
  {
    title: "Start here",
    entries: [
      ["login", "Sign in with your browser"],
      [
        "status",
        "See where you are signed in and what is open",
      ],
      ["logout", "Forget the sign-in on this computer"],
    ],
  },
  {
    title: "Read",
    entries: [
      [
        "show [project]",
        "Show what is true about a project now",
      ],
      ["find <words>", "Search the saved facts"],
    ],
  },
  {
    title: "Save",
    entries: [
      [
        'tell "<fact>"',
        "Save a fact, or one on each piped line",
      ],
      ["done <fact id>", "Mark facts as finished"],
      [
        'new "<name>"',
        "Create a project, with --description",
      ],
    ],
  },
  {
    title: "Coding tools",
    entries: [
      ["link [project]", "Link this folder to a project"],
      [
        "codex",
        "Load a linked project's facts when Codex starts",
      ],
      ["codex --remove", "Undo that"],
    ],
  },
  {
    title: "Options",
    entries: [
      [
        "--project <name>",
        "Another project than the linked one",
      ],
      [
        "--space <name>",
        "Needed only when several spaces are open",
      ],
      [
        "--kind <kind>",
        "tell: status, decision, open_item, preference or background",
      ],
      [
        "--replaces <fact id>",
        "tell: the fact that this one takes the place of",
      ],
      [
        "--about-me",
        "tell: a fact about you and not the project",
      ],
      [
        "--history",
        "find: finished and replaced facts as well",
      ],
      [
        "--from <number>",
        "find: go on where a long list stopped",
      ],
      [
        "--even-if-similar",
        "new: there is a project with a similar name",
      ],
      [
        "--address <address>",
        "login: a copy of the service that you run",
      ],
      ["--json", "Print the answer as JSON, for scripts"],
    ],
  },
];

const EXAMPLE =
  'oncetold tell "Launch moved to 12 April." --kind decision';

const COLUMN_WIDTH =
  2 +
  Math.max(
    ...GROUPS.flatMap(({ entries }) =>
      entries.map(([usage]) => usage.length),
    ),
  );

/** @param {string} version */
export function createHelp(version) {
  const groups = GROUPS.map(({ title, entries }) =>
    [
      bold(title),
      ...entries.map(
        ([usage, explanation]) =>
          `  ${violet(usage.padEnd(COLUMN_WIDTH))}${explanation}`,
      ),
    ].join("\n"),
  );
  return [
    `${bold(violet("oncetold"))} ${dim(version)}\nOne shared set of facts for all your AI assistants.`,
    `${bold("Usage")}\n  oncetold <command> [options]`,
    ...groups,
    `${bold("Example")}\n  ${EXAMPLE}`,
  ].join("\n\n");
}
