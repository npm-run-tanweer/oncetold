import { cleanText } from "./clean-text";

const FINAL_FULL_STOP = /[.。।]+$/u;

/** Two facts with the same key say exactly the same. */
export function createFactKey(cleanedText: string): string {
  const key = cleanedText
    .toLowerCase()
    .replace(FINAL_FULL_STOP, "")
    .trim();
  return key || cleanedText;
}

/** Two names with the same key are the same name. */
export function createNameKey(name: string): string {
  return cleanText(name.normalize("NFKC")).toLowerCase();
}

/**
 * Names with different numbers are never close, so that
 * "Website 2025" isn't taken for "Website 2026".
 */
export function haveSameNumbers(
  firstKey: string,
  secondKey: string,
): boolean {
  return listNumbers(firstKey) === listNumbers(secondKey);
}

function listNumbers(text: string): string {
  return (text.match(/\p{Nd}+/gu) ?? []).join(",");
}
