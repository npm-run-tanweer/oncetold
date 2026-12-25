const CHARACTERS = "23456789abcdefghjkmnpqrstuvwxyz";
const CHARACTER_COUNT = 8;

/** Looks like a fact's id, for facts that aren't kept. */
export function createPracticeId(): string {
  const values = crypto.getRandomValues(
    new Uint8Array(CHARACTER_COUNT),
  );
  const characters = Array.from(
    values,
    (value) => CHARACTERS[value % CHARACTERS.length],
  );
  return `f_${characters.join("")}`;
}
