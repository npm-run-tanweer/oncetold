import {
  cleanText,
  countCharacters,
} from "@/common/text/clean-text";
import { createFactKey } from "@/common/text/comparison-keys";
import { splitIntoWords } from "@/common/text/split-into-words";
import { limits } from "@/configuration/limits";

import {
  type FactKind,
  KINDS_ABOUT_PERSON,
} from "../types/facts.types";

/** The forms of a text that are stored with a fact. */
export interface PreparedText {
  body: string;
  bodyKey: string;
  words: string[];
}

export function prepareText(text: string): PreparedText {
  const body = cleanText(text);
  return {
    body,
    bodyKey: createFactKey(body),
    words: splitIntoWords(body),
  };
}

/** Says what is wrong with a fact, or returns null. */
export function findProblem(
  body: string,
  kind: FactKind,
  isAboutPerson: boolean,
): string | null {
  if (!body) return "The text is empty.";

  const characterCount = countCharacters(body);
  if (characterCount > limits.factCharacters) {
    return `The text has ${characterCount} characters, and a fact can have up to ${limits.factCharacters}.`;
  }

  const isKindAllowed =
    !isAboutPerson ||
    (KINDS_ABOUT_PERSON as readonly FactKind[]).includes(
      kind,
    );
  return isKindAllowed
    ? null
    : "A fact about the person can only be background or a preference.";
}
