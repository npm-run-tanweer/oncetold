const LIST_MARK = /^(?:[-*•–]|\d{1,3}[.)])\s+/;
const HEADING = /^#{1,6}\s|:$/;
const EMPHASIS = /\*\*|__/g;
const PREFERENCE_WORDS =
  /\b(?:prefers?|likes?|dislikes?|wants?|avoids?|always|never)\b/i;

/** Turns pasted text into single statements to pick from. */
export function splitIntoLines(text: string): string[] {
  const lines = text
    .split("\n")
    .map((line) =>
      line
        .replaceAll(EMPHASIS, "")
        .trim()
        .replace(LIST_MARK, "")
        .trim(),
    )
    .filter((line) => line && !HEADING.test(line));
  return [...new Set(lines)];
}

/** A first guess, which the person can change. */
export function isLikelyPreference(line: string): boolean {
  return PREFERENCE_WORDS.test(line);
}
