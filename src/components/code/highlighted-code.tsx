import {
  type CodeLanguage,
  type CodePartKind,
  splitCode,
} from "./split-code";

export const CODE_STYLES: Record<
  CodePartKind,
  string | undefined
> = {
  plain: undefined,
  command: "text-accent",
  flag: "text-muted-foreground",
  text: "text-code-text",
  number: "text-code-number",
  key: "text-accent",
  id: "text-accent",
  comment: "text-muted-foreground",
};

export function HighlightedCode({
  code,
  language,
}: {
  code: string;
  language?: CodeLanguage;
}) {
  return splitCode(code, language).map(
    ({ kind, text }, index) =>
      kind === "plain" ? (
        text
      ) : (
        <span key={index} className={CODE_STYLES[kind]}>
          {text}
        </span>
      ),
  );
}
