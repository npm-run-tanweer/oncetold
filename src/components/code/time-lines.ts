import { type CodePartKind, splitCode } from "./split-code";

export interface TerminalLine {
  kind: "command" | "answer";
  text: string;
}

export interface TimedLine extends TerminalLine {
  /** Both in milliseconds. */
  start: number;
  duration: number;
}

const FIRST_LINE_AFTER = 250;
const FOR_EACH_CHARACTER = 24;
const LONGEST_COMMAND = 1100;
/** The service thinks for a moment. */
const BEFORE_AN_ANSWER = 320;
const BETWEEN_ANSWERS = 45;
const AFTER_AN_ANSWER = 520;

/** When each line of a session appears, and for how long. */
export function timeLines(lines: readonly TerminalLine[]): {
  timedLines: TimedLine[];
  end: number;
} {
  let start = FIRST_LINE_AFTER;
  const timedLines: TimedLine[] = [];
  for (const [index, line] of lines.entries()) {
    const duration =
      line.kind === "command"
        ? Math.min(
            LONGEST_COMMAND,
            line.text.length * FOR_EACH_CHARACTER,
          )
        : BETWEEN_ANSWERS;
    timedLines.push({ ...line, start, duration });
    start += duration;
    const next = lines[index + 1];
    if (next && next.kind !== line.kind) {
      start +=
        next.kind === "answer"
          ? BEFORE_AN_ANSWER
          : AFTER_AN_ANSWER;
    }
  }
  return { timedLines, end: start };
}

export interface TimedWord {
  word: string;
  kind: CodePartKind;
  /** In milliseconds. */
  typedAt: number;
}

/** When each word of a command is typed. */
export function timeWords({
  text,
  start,
  duration,
}: TimedLine): TimedWord[] {
  const timedWords: TimedWord[] = [];
  let typedCount = 0;
  for (const { kind, text: part } of splitCode(
    text,
    "shell",
  )) {
    for (const [word] of part.matchAll(/\S+\s*|\s+/g)) {
      typedCount += word.length;
      const previousWord = timedWords.at(-1);
      // A new line must never start with a space.
      if (previousWord && !word.trim()) {
        previousWord.word += word;
        continue;
      }
      timedWords.push({
        word,
        kind,
        typedAt: Math.round(
          start +
            ((typedCount - word.length) / text.length) *
              duration,
        ),
      });
    }
  }
  return timedWords;
}
