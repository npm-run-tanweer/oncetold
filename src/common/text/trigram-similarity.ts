/**
 * Trigram similarity using padded character trigrams:
 * each word is padded with two leading spaces and one
 * trailing space before extracting unique 3-character grams.
 */
function buildTrigrams(text: string): Set<string> {
  const grams = new Set<string>();
  const normalized = text.trim().toLowerCase();
  if (!normalized) return grams;
  const words = normalized.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  for (const word of words) {
    const padded = `  ${word} `;
    for (let index = 0; index <= padded.length - 3; index += 1) {
      grams.add(padded.slice(index, index + 3));
    }
  }
  return grams;
}

/** Similarity in [0, 1] between two full strings. */
export function calculateSimilarity(
  first: string,
  second: string,
): number {
  const firstGrams = buildTrigrams(first);
  const secondGrams = buildTrigrams(second);
  if (firstGrams.size === 0 || secondGrams.size === 0) {
    return 0;
  }
  let sharedCount = 0;
  for (const gram of firstGrams) {
    if (secondGrams.has(gram)) sharedCount += 1;
  }
  const unionSize =
    firstGrams.size + secondGrams.size - sharedCount;
  return unionSize === 0 ? 0 : sharedCount / unionSize;
}

/**
 * Best similarity of `term` against any word inside `text`.
 */
export function calculateWordSimilarity(
  term: string,
  text: string,
): number {
  const termGrams = buildTrigrams(term);
  if (termGrams.size === 0) return 0;
  const words = text
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
  let bestScore = 0;
  for (const word of words) {
    const wordGrams = buildTrigrams(word);
    if (wordGrams.size === 0) continue;
    let sharedCount = 0;
    for (const gram of termGrams) {
      if (wordGrams.has(gram)) sharedCount += 1;
    }
    const unionSize =
      termGrams.size + wordGrams.size - sharedCount;
    const score =
      unionSize === 0 ? 0 : sharedCount / unionSize;
    if (score > bestScore) bestScore = score;
  }
  return bestScore;
}
