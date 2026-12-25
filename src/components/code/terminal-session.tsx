"use client";

import { useInView } from "motion/react";
import { type CSSProperties, useRef } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";

import {
  CODE_STYLES,
  HighlightedCode,
} from "./highlighted-code";
import {
  type TerminalLine,
  type TimedLine,
  timeLines,
  timeWords,
} from "./time-lines";

/**
 * What a terminal shows, typed line by line once it comes
 * into view. All of it is there from the start, so the box
 * never grows and a screen reader gets the whole text.
 */
export function TerminalSession({
  lines,
  className,
}: {
  lines: readonly TerminalLine[];
  className?: string;
}) {
  const sessionReference = useRef<HTMLDivElement>(null);
  const isInView = useInView(sessionReference, {
    once: true,
    amount: 0.4,
  });
  const { timedLines, end } = timeLines(lines);
  return (
    <div
      ref={sessionReference}
      data-running={isInView || undefined}
      className={combineClassNames(
        "terminal-session font-mono text-[0.8125rem] leading-[1.75] sm:text-sm sm:leading-[1.75]",
        className,
      )}
    >
      {timedLines.map((line) =>
        line.kind === "command" ? (
          <p
            key={line.start}
            className="wrap-anywhere whitespace-pre-wrap not-first:mt-4"
          >
            <TypedCommand {...line} />
          </p>
        ) : (
          <p
            key={line.start}
            style={startAt(line.start)}
            className="terminal-print wrap-anywhere whitespace-pre-wrap text-muted-foreground"
          >
            <HighlightedCode
              code={line.text}
              language="text"
            />
          </p>
        ),
      )}
      <span
        aria-hidden
        className="terminal-cursor mt-4 block h-[1.2em] w-[0.6em] bg-accent"
        style={startAt(end)}
      />
    </div>
  );
}

/**
 * A command appears word by word. That also looks right
 * where a long one goes on in the next line.
 */
function TypedCommand(line: TimedLine) {
  return (
    <>
      <span
        aria-hidden
        style={startAt(line.start)}
        className="terminal-print text-muted-foreground select-none"
      >
        {"$ "}
      </span>
      {timeWords(line).map(({ word, typedAt, kind }) => (
        <span
          key={typedAt}
          style={startAt(typedAt)}
          className={combineClassNames(
            // Browsers would break an option at a hyphen.
            "terminal-print inline-block max-w-full",
            CODE_STYLES[kind],
          )}
        >
          {word}
        </span>
      ))}
    </>
  );
}

function startAt(milliseconds: number): CSSProperties {
  return {
    "--line-start": `${milliseconds}ms`,
  } as CSSProperties;
}
