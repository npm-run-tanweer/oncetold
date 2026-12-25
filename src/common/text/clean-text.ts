/**
 * Characters that can hide text from a reader: control
 * characters, direction overrides, invisible tags and
 * zero-width spaces. The joiners U+200C and U+200D stay,
 * because Hindi, Persian and emoji need them.
 */
const HIDDEN_CHARACTERS =
  /[\p{Cc}\u{AD}\u{200B}\u{200E}\u{200F}\u{202A}-\u{202E}\u{2060}\u{2066}-\u{2069}\u{FEFF}\u{E0000}-\u{E007F}]/gu;
const WHITE_SPACE = /\s+/gu;

/** Makes text from people and assistants safe to store. */
export function cleanText(text: string): string {
  return text
    .toWellFormed()
    .normalize("NFC")
    .replaceAll(WHITE_SPACE, " ")
    .replaceAll(HIDDEN_CHARACTERS, "")
    .replaceAll(WHITE_SPACE, " ")
    .trim();
}

/** Counts the way Postgres does: one emoji is not two. */
export function countCharacters(text: string): number {
  return [...text].length;
}
