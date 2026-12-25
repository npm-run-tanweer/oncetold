import type { CodeLanguage } from "@/components/code/split-code";
import type { TerminalLine } from "@/components/code/time-lines";
import type { MenuPageKey } from "@/configuration/public-pages";
import type { ToolParameter } from "@/modules/connector/types/tool-description.types";

/**
 * A documentation page is data. In every text, `code` and
 * [links](/address) are written as in Markdown.
 */
export interface DocumentationPage {
  pageKey: MenuPageKey;
  title: string;
  text: string;
  sections: DocumentationSection[];
}

export interface DocumentationSection {
  /** The part of the address after the #. */
  id: string;
  title: string;
  blocks: DocumentationBlock[];
}

export interface DocumentationStep {
  title: string;
  text: string;
  code?: string;
}

/** One way of doing the same thing. */
export interface DocumentationPath {
  name: string;
  steps: DocumentationStep[];
}

export interface CodeSample {
  label: string;
  code: string;
  language?: CodeLanguage;
}

export type DocumentationBlock =
  | { kind: "text"; text: string }
  | { kind: "note"; text: string }
  | ({ kind: "code" } & CodeSample)
  /** What is sent, in one or more languages, and the answer. */
  | {
      kind: "exchange";
      requests: CodeSample[];
      answer: CodeSample;
    }
  | { kind: "terminal"; lines: TerminalLine[] }
  /** A terminal to type into. */
  | { kind: "practice" }
  | { kind: "steps"; steps: DocumentationStep[] }
  | {
      kind: "paths";
      label: string;
      paths: DocumentationPath[];
    }
  | {
      kind: "terms";
      terms: { name: string; text: string }[];
    }
  | { kind: "table"; columns: string[]; rows: string[][] }
  | {
      kind: "endpoint";
      method: "GET" | "POST";
      address: string;
    }
  | {
      kind: "parameters";
      title: string;
      parameters: ToolParameter[];
    }
  /** Cards that lead to the other pages. */
  | { kind: "pages" };
