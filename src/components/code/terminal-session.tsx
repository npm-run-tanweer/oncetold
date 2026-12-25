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

/** Compact animated terminal readout, typed line by line. */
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
    amount: 0.35,
  });
  const { timedLines, end } = timeLines(lines);
  return (
    <div
      ref={sessionReference}
      data-running={isInView || undefined}
      className={combineClassNames(
        "terminal-session font-mono text-[0.75rem] leading-[1.7] sm:text-[0.8125rem] sm:leading-[1.7]",
        className,
      )}
    >
      {timedLines.map((line) =>
        line.kind === "command" ? (
          <p
            key={line.start}
            className="wrap-anywhere whitespace-pre-wrap not-first:mt-3"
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
        className="terminal-cursor mt-3 block h-[1.1em] w-[0.55em] bg-accent"
        style={startAt(end)}
      />
    </div>
  );
}

function TypedCommand(line: TimedLine) {
  return (
    <>
      <span
        aria-hidden
        style={startAt(line.start)}
        className="terminal-print text-accent select-none"
      >
        {"❯ "}
      </span>
      {timeWords(line).map(({ word, typedAt, kind }) => (
        <span
          key={typedAt}
          style={startAt(typedAt)}
          className={combineClassNames(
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
