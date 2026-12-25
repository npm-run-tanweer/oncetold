import { styleText } from "node:util";

/**
 * Characters that could move the cursor, recolour the
 * screen or turn text around. Line breaks stay.
 */
const HIDDEN_CHARACTERS =
  /(?!\n)[\p{Cc}\u{202A}-\u{202E}\u{2066}-\u{2069}\u{E0000}-\u{E007F}]/gu;

const COLORS_NEEDED = 256;
const VIOLET = "\u{1B}[38;5;141m";
const NORMAL_COLOR = "\u{1B}[39m";

/**
 * False in a file, in another program and with NO_COLOR.
 *
 * @param {NodeJS.WriteStream} output
 */
export function isColorful(output) {
  return output.isTTY && output.hasColors(COLORS_NEEDED);
}

/** @param {string} text */
export function violet(text) {
  return isColorful(process.stdout)
    ? `${VIOLET}${text}${NORMAL_COLOR}`
    : text;
}

/** @param {string} text */
export function bold(text) {
  return isColorful(process.stdout)
    ? styleText("bold", text)
    : text;
}

/** @param {string} text */
export function dim(text) {
  return isColorful(process.stdout)
    ? styleText("dim", text)
    : text;
}

/** @param {string} text */
export function cleanForTerminal(text) {
  return text.replaceAll(HIDDEN_CHARACTERS, "");
}

/** @param {string} text */
export function print(text) {
  console.log(cleanForTerminal(text));
}
