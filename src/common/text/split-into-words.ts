import { isCommonWord } from "./common-words";

const wordSegmenter = new Intl.Segmenter("en", {
  granularity: "word",
});

/**
 * Splits text into different words, in lower case. It also
 * works for languages written without spaces.
 */
export function splitIntoWords(text: string): string[] {
  const normalizedText = text
    .normalize("NFKC")
    .toLowerCase();
  const words = [...wordSegmenter.segment(normalizedText)]
    .filter((segment) => segment.isWordLike)
    .map((segment) => segment.segment);
  return [...new Set(words)];
}

/** The words of a search, without the very common ones. */
export function findSearchTerms(
  wordings: string[],
): string[] {
  const words = splitIntoWords(wordings.join("\n"));
  const usefulWords = words.filter(
    (word) => !isCommonWord(word),
  );
  return usefulWords.length > 0 ? usefulWords : words;
}
