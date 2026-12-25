/** "script" is JavaScript and Python. */
export type CodeLanguage =
  "shell" | "json" | "script" | "text";

export type CodePartKind =
  | "plain"
  | "command"
  | "flag"
  | "text"
  | "number"
  | "key"
  | "id"
  | "comment";

export interface CodePart {
  kind: CodePartKind;
  text: string;
}

const FACT_OR_PROJECT = String.raw`(?<id>\b[pfsc]_[2-9a-hjkmnp-z]{8}\b)`;
const QUOTED = String.raw`"[^"\n]*"|'[^'\n]*'`;

/** The name of a group is the kind of part it finds. */
const PARTS: Record<CodeLanguage, RegExp> = {
  shell: new RegExp(
    String.raw`(?<comment>^#.*$|(?<=\s)#\s.*$)|(?<text>${QUOTED})|(?<command>^\/?[\w.-]+|(?<=\|\s)[\w.-]+)|(?<flag>(?<=\s)--?[\w-]+)|${FACT_OR_PROJECT}`,
    "gm",
  ),
  json: new RegExp(
    String.raw`(?<key>"[^"\n]*"(?=\s*:))|(?<text>"[^"\n]*")|(?<number>\b\d+\b|\btrue\b|\bfalse\b|\bnull\b)`,
    "gm",
  ),
  script: new RegExp(
    String.raw`(?<comment>\/\/.*$|^\s*#.*$)|(?<text>${QUOTED})|(?<command>\b(?:const|await|import|from|new|return|print|def)\b)|(?<number>\b\d+\b)`,
    "gm",
  ),
  text: new RegExp(
    `(?<comment>^#.*$)|${FACT_OR_PROJECT}`,
    "gm",
  ),
};

const SHELL_START =
  /^(?:claude|codex|curl|npm|npx|oncetold|\/\w)/;

/**
 * ponytail: a few patterns, not a real parser. They are
 * enough for the short examples that we write ourselves.
 */
export function splitCode(
  code: string,
  language: CodeLanguage = guessLanguage(code),
): CodePart[] {
  const parts: CodePart[] = [];
  let end = 0;
  const matches = code.matchAll(PARTS[language]);
  for (const match of matches) {
    const [text] = match;
    if (match.index > end) {
      parts.push({
        kind: "plain",
        text: code.slice(end, match.index),
      });
    }
    const kind = Object.entries(match.groups ?? {}).find(
      ([, found]) => found !== undefined,
    )?.[0];
    parts.push({
      kind: (kind ?? "plain") as CodePartKind,
      text,
    });
    end = match.index + text.length;
  }
  if (end < code.length) {
    parts.push({ kind: "plain", text: code.slice(end) });
  }
  return parts;
}

function guessLanguage(code: string): CodeLanguage {
  if (code.startsWith("{")) return "json";
  return SHELL_START.test(code) ? "shell" : "text";
}
