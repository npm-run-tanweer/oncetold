import { LINK, PURPOSE } from "./sentence-parts";

const PASSWORD_NAME =
  "password|passcode|passphrase|passwd|pwd|pass word|पासवर्ड|contraseña|passwort|mot de passe";

/** "password for the router is …", "Passwort: …". */
const PASSWORD_PHRASE = new RegExp(
  String.raw`(?<![\p{L}\p{M}\p{Nd}])(?:${PASSWORD_NAME})${PURPOSE}${LINK}(["'“‘]?)(\S+)(?:\s+(\S+))?`,
  "giu",
);

/** "PIN for the office door is …" */
const PIN_PHRASE = new RegExp(
  String.raw`(?<![\p{L}\p{M}\p{Nd}])pin(?: code| number)?${PURPOSE}${LINK}["'“‘]?(\p{Nd}[\p{Nd}-]{3,})(?![\p{L}\p{Nd},])(?:\s+(\S+))?`,
  "giu",
);

/** "password Blue42Horse!", without anything between. */
const PASSWORD_NEXT_TO_NAME = new RegExp(
  String.raw`(?<![\p{L}\p{M}\p{Nd}])(?:${PASSWORD_NAME})\s+(\S+)`,
  "giu",
);

/** "Server login: admin / Blue42Horse!" */
const SIGN_IN_PAIR = new RegExp(
  String.raw`(?<![\p{L}\p{M}\p{Nd}])(?:log-?in|credentials|user ?name|user)${PURPOSE}${LINK}\S+\s*(?:[/|,:]|and)\s*(\S+)`,
  "giu",
);

/** "Password: letmein", with nothing after it. */
const PLAIN_WORD_PASSWORD = new RegExp(
  String.raw`(?<![\p{L}\p{M}\p{Nd}])(?:${PASSWORD_NAME})\s*[:=]\s*(\p{L}{4,})[.!]?\s*$`,
  "iu",
);

const SURROUNDING_PUNCTUATION =
  /^["'“‘([{<]+|["'”’)\]}>.,;!?]+$/gu;

/** "12 characters" describes a password. It isn't one. */
const UNIT_WORDS =
  /^(?:characters?|digits?|letters?|symbols?|words?|days?|weeks?|months?|years?|hours?|minutes?|attempts?|or|to|and|%)/iu;

/** Words about a password that stand where one could. */
const STATE_WORDS =
  /^(?:required|optional|none|unknown|hidden|changed|unchanged|reset|expired|forgotten|pending|missing|empty|secret|shared|safe)$/iu;

const SHORTEST_NUMBER_CODE = 4;
const SHORTEST_MADE_UP_WORD = 8;

/**
 * Finds a sentence that gives a password away, and leaves
 * sentences about passwords alone.
 */
export function containsPassword(text: string): boolean {
  return (
    containsPasswordPhrase(text) ||
    containsPin(text) ||
    containsPlainWordPassword(text) ||
    [
      ...text.matchAll(PASSWORD_NEXT_TO_NAME),
      ...text.matchAll(SIGN_IN_PAIR),
    ].some(([, value = ""]) => looksMadeUp(value))
  );
}

function containsPasswordPhrase(text: string): boolean {
  return [...text.matchAll(PASSWORD_PHRASE)].some(
    ([, openingQuote, value = "", nextWord = ""]) =>
      Boolean(openingQuote) ||
      looksLikePassword(value, nextWord),
  );
}

function containsPin(text: string): boolean {
  return [...text.matchAll(PIN_PHRASE)].some(
    (match) => !UNIT_WORDS.test(match[2] ?? ""),
  );
}

function containsPlainWordPassword(text: string): boolean {
  const word = PLAIN_WORD_PASSWORD.exec(text)?.[1];
  return word !== undefined && !STATE_WORDS.test(word);
}

function looksLikePassword(
  value: string,
  nextWord: string,
): boolean {
  const candidate = removePunctuation(value);
  if (/^\p{Nd}+\+?$/u.test(candidate)) {
    return (
      candidate.length >= SHORTEST_NUMBER_CODE &&
      !UNIT_WORDS.test(nextWord)
    );
  }
  const hasDigit = /\p{Nd}/u.test(candidate);
  const hasSymbol = /[^\p{L}\p{M}\p{Nd}'’-]/u.test(
    candidate,
  );
  const hasInnerCapital = /\p{Ll}\p{Lu}/u.test(candidate);
  return hasDigit || hasSymbol || hasInnerCapital;
}

/** Stricter, for a word that nothing calls a password. */
function looksMadeUp(value: string): boolean {
  const candidate = removePunctuation(value);
  const hasMixedLetters =
    /\p{Ll}/u.test(candidate) && /\p{Lu}/u.test(candidate);
  const hasSymbol = /[^\p{L}\p{M}\p{Nd}.'’-]/u.test(
    candidate,
  );
  return (
    candidate.length >= SHORTEST_MADE_UP_WORD &&
    /\p{Nd}/u.test(candidate) &&
    /\p{L}/u.test(candidate) &&
    (hasMixedLetters || hasSymbol)
  );
}

function removePunctuation(value: string): string {
  return value.replaceAll(SURROUNDING_PUNCTUATION, "");
}
