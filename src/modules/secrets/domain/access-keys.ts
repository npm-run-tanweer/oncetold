import { LINK, PURPOSE } from "./sentence-parts";

/**
 * Keys that Secretlint leaves alone because they stand
 * without the name of the setting they belong to.
 */
const ACCESS_KEY_PATTERNS = [
  /-----BEGIN [A-Z ]*PRIVATE KEY/,
  /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/,
  /\b(?:gh[pousr]_\w{30,}|github_pat_\w{30,}|glpat-[\w-]{20,})/,
  /\beyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]{10,}/,
  /\b(?:sk|pk|rk)[-_](?:live|test|proj|ant)[-_][\w-]{12,}/i,
  /\botk_[\w-]{20,}/,
];

/** "The API key for the map is …" and something random. */
const NAMED_KEY = new RegExp(
  String.raw`\b(?:(?:api|access|secret|private|auth|client|recovery|seed)[ _-]?(?:key|token|secret|code|phrase)|token|secret)${PURPOSE}${LINK}["'“‘]?([\w+/=-]{12,})`,
  "giu",
);

export function containsAccessKey(text: string): boolean {
  return (
    ACCESS_KEY_PATTERNS.some((pattern) =>
      pattern.test(text),
    ) ||
    [...text.matchAll(NAMED_KEY)].some(([, value = ""]) =>
      looksRandom(value),
    )
  );
}

function looksRandom(value: string): boolean {
  return /\d/.test(value) && /[a-z]/i.test(value);
}
