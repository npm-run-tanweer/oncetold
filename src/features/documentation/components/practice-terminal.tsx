"use client";

import {
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";

import { CodeWindow } from "@/components/code/code-window";
import { HighlightedCode } from "@/components/code/highlighted-code";

import { practiceTexts } from "../content/practice-texts";
import {
  PRACTICE_FACTS,
  runPracticeCommand,
} from "../helpers/run-practice-command";
import { createPracticeId } from "../helpers/create-practice-id";

interface Entry {
  command: string;
  answer: string;
}

/** A terminal to type into. Nothing leaves the page. */
export function PracticeTerminal() {
  const [facts, setFacts] = useState(PRACTICE_FACTS);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [line, setLine] = useState("");
  /** How far back the arrow keys have gone. */
  const [stepsBack, setStepsBack] = useState(0);
  const inputReference = useRef<HTMLInputElement>(null);
  const logReference = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const log = logReference.current;
    log?.scrollTo({ top: log.scrollHeight });
  }, [entries]);

  const runLine = (command: string) => {
    setLine("");
    setStepsBack(0);
    if (/^\s*(?:oncetold\s+)?clear\s*$/.test(command)) {
      setEntries([]);
      return;
    }
    const result = runPracticeCommand(
      facts,
      command,
      createPracticeId(),
    );
    setFacts(result.facts);
    setEntries([
      ...entries,
      { command, answer: result.answer },
    ]);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (line.trim()) runLine(line.trim());
  };

  const recall = (event: KeyboardEvent) => {
    const step = { ArrowUp: 1, ArrowDown: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = Math.min(
      entries.length,
      Math.max(0, stepsBack + step),
    );
    setStepsBack(next);
    setLine(entries.at(-next)?.command ?? "");
    if (next === 0) setLine("");
  };

  return (
    <div className="grid gap-3">
      <CodeWindow
        title={practiceTexts.title}
        className="focus-within:border-accent"
      >
        <div
          ref={logReference}
          className="h-96 cursor-text overflow-y-auto overscroll-contain p-5 font-mono text-[0.8125rem] leading-[1.75] sm:text-sm sm:leading-[1.75]"
          onClick={() => {
            // Marked text is there to be copied.
            if (!getSelection()?.toString()) {
              inputReference.current?.focus({
                preventScroll: true,
              });
            }
          }}
        >
          <p className="text-muted-foreground">
            {practiceTexts.welcome}
          </p>
          <div role="log" aria-label={practiceTexts.log}>
            {entries.map(({ command, answer }, index) => (
              <div key={index} className="mt-4">
                <p className="wrap-anywhere whitespace-pre-wrap">
                  <Prompt />
                  <HighlightedCode
                    code={command}
                    language="shell"
                  />
                </p>
                <p className="wrap-anywhere whitespace-pre-wrap text-muted-foreground">
                  <HighlightedCode
                    code={answer}
                    language="text"
                  />
                </p>
              </div>
            ))}
          </div>
          <form
            onSubmit={submit}
            className="mt-4 flex items-baseline"
          >
            <Prompt />
            <input
              ref={inputReference}
              value={line}
              onChange={(event) =>
                setLine(event.target.value)
              }
              onKeyDown={recall}
              aria-label={practiceTexts.input}
              placeholder={practiceTexts.placeholder}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
              className="min-w-0 flex-1 bg-transparent caret-accent outline-none placeholder:text-muted-foreground/70 max-sm:text-base"
            />
          </form>
        </div>
      </CodeWindow>
      <ul
        aria-label={practiceTexts.suggestions}
        className="flex flex-wrap gap-2"
      >
        {practiceTexts.commands.map((command) => (
          <li key={command}>
            <button
              type="button"
              onClick={() => runLine(command)}
              className="cursor-pointer rounded-md border px-3 py-1.5 text-left font-mono text-xs text-muted-foreground transition-[background-color,border-color,color,transform] duration-150 hover:border-accent-border hover:bg-accent-panel hover:text-foreground active:scale-[0.98]"
            >
              {command}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Prompt() {
  return (
    <span
      aria-hidden
      className="whitespace-pre text-accent select-none"
    >
      {"$ "}
    </span>
  );
}
