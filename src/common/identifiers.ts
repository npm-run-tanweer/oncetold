import { randomInt } from "node:crypto";

/** Digits and letters that can't be mistaken for others. */
const CHARACTERS = "23456789abcdefghjkmnpqrstuvwxyz";
const RANDOM_CHARACTER_COUNT = 8;
const ATTEMPTS = 5;

const PREFIXES = {
  space: "s_",
  project: "p_",
  fact: "f_",
  connection: "c_",
} as const;

export type IdentifierKind = keyof typeof PREFIXES;

export function createIdentifier(
  kind: IdentifierKind,
): string {
  const randomPart = Array.from(
    { length: RANDOM_CHARACTER_COUNT },
    () => CHARACTERS[randomInt(CHARACTERS.length)],
  );
  return PREFIXES[kind] + randomPart.join("");
}

export function isIdentifier(
  kind: IdentifierKind,
  text: string,
): boolean {
  const pattern = new RegExp(
    `^${PREFIXES[kind]}[${CHARACTERS}]{${RANDOM_CHARACTER_COUNT}}$`,
  );
  return pattern.test(text);
}

/**
 * Adds a row under a new id. The insert returns nothing
 * when the id is taken, and another one is tried.
 */
export async function insertWithNewIdentifier<Row>(
  kind: IdentifierKind,
  insert: (id: string) => Promise<Row | undefined>,
): Promise<Row> {
  for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
    const row = await insert(createIdentifier(kind));
    if (row) return row;
  }
  throw new Error(`No free id was found for a ${kind}.`);
}
