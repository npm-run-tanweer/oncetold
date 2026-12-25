"use client";

import { type ReactNode, useState } from "react";

import { AssistantLogo } from "@/components/assistants/assistant-logo";
import { HighlightedText } from "@/components/assistants/highlighted-text";
import { combineClassNames } from "@/components/helpers/combine-class-names";
import {
  sectionTitleStyle,
  sectionWidthStyle,
} from "@/components/page/section-styles";
import { assistants } from "@/configuration/assistants";

import { featuresTexts } from "../content/features";

const rowStyle =
  "flex items-center gap-4 rounded-md border px-4 py-3";

/** Four promises, each with a small picture of itself. */
export function FeaturesSection() {
  const { changes, spaces, refusals, conversations } =
    featuresTexts;
  return (
    <section
      className={combineClassNames(
        sectionWidthStyle,
        "pt-20 sm:pt-28",
      )}
    >
      <h2
        className={combineClassNames(
          sectionTitleStyle,
          "max-w-[16ch]",
        )}
      >
        {featuresTexts.title}
      </h2>
      <div className="mt-8 grid gap-3 sm:mt-10 lg:grid-cols-12">
        <Feature {...changes} className="lg:col-span-7">
          <ChangesPicture />
        </Feature>
        <Feature {...spaces} className="lg:col-span-5">
          <SpacesPicture />
        </Feature>
        <Feature {...refusals} className="lg:col-span-5">
          <RefusalPicture />
        </Feature>
        <Feature
          {...conversations}
          className="lg:col-span-7"
        >
          <ConversationPicture />
        </Feature>
      </div>
    </section>
  );
}

function Feature({
  title,
  text,
  className,
  children,
}: {
  title: string;
  text: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <article
      className={combineClassNames(
        "flex flex-col justify-between gap-6 rounded-xl border bg-panel p-5 transition-colors duration-200 hover:border-accent-border sm:p-6",
        className,
      )}
    >
      <div className="flex min-h-40 flex-col justify-center lg:min-h-48">
        {children}
      </div>
      <div className="grid gap-1.5">
        <h3 className="text-lg leading-tight tracking-[-0.02em]">
          {title}
        </h3>
        <p className="max-w-[34rem] text-[0.8125rem] leading-relaxed text-muted-foreground">
          {text}
        </p>
      </div>
    </article>
  );
}

function ChangesPicture() {
  return (
    <ol className="grid gap-2">
      {featuresTexts.changes.history.map(
        ({ source, text, date, isCurrent }) => (
          <li
            key={date}
            className={combineClassNames(
              rowStyle,
              isCurrent
                ? "border-accent bg-accent-panel lg:py-5"
                : "bg-background text-muted-foreground",
            )}
          >
            <span
              style={{ color: assistants[source].colour }}
            >
              <AssistantLogo
                assistantKey={source}
                className="size-5 shrink-0"
              />
            </span>
            <span className="sr-only">
              {assistants[source].name}
            </span>
            <span
              className={combineClassNames(
                "flex-1 text-[0.8125rem]",
                isCurrent
                  ? "tracking-[-0.01em] text-foreground"
                  : "line-through decoration-border-strong",
              )}
            >
              {text}
            </span>
            <span className="font-mono text-xs text-muted-foreground">
              {date}
            </span>
          </li>
        ),
      )}
    </ol>
  );
}

function SpacesPicture() {
  const { spaces, hint, open, closed } =
    featuresTexts.spaces;
  const [openSpaces, setOpenSpaces] = useState<string[]>(
    spaces
      .filter(({ isOpen }) => isOpen)
      .map(({ name }) => name),
  );
  return (
    <div className="grid gap-2">
      <p className="flex items-center gap-2.5 pb-1">
        <span style={{ color: assistants.chatgpt.colour }}>
          <AssistantLogo
            assistantKey="chatgpt"
            className="size-5"
          />
        </span>
        {hint}
      </p>
      {spaces.map(({ name }) => {
        const isOpen = openSpaces.includes(name);
        return (
          <button
            key={name}
            type="button"
            aria-pressed={isOpen}
            onClick={() =>
              setOpenSpaces(
                isOpen
                  ? openSpaces.filter(
                      (space) => space !== name,
                    )
                  : [...openSpaces, name],
              )
            }
            className={combineClassNames(
              rowStyle,
              "cursor-pointer justify-between text-left transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.985]",
              isOpen
                ? "border-accent-border bg-accent-panel"
                : "bg-background text-muted-foreground hover:border-border-strong",
            )}
          >
            {name}
            <span
              className={combineClassNames(
                "font-mono text-xs",
                isOpen && "text-accent",
              )}
            >
              {isOpen ? open : closed}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function RefusalPicture() {
  const { attempt, answer } = featuresTexts.refusals;
  return (
    <div className="grid gap-2 font-mono text-sm">
      <p
        className={combineClassNames(
          rowStyle,
          "bg-background",
        )}
      >
        <span aria-hidden className="text-muted-foreground">
          {">"}
        </span>
        {attempt}
      </p>
      <p
        className={combineClassNames(
          rowStyle,
          "border-destructive/40 text-destructive",
        )}
      >
        <span aria-hidden>×</span>
        {answer}
      </p>
    </div>
  );
}

function ConversationPicture() {
  const { chat, keptLine, kept } =
    featuresTexts.conversations;
  return (
    <ul className="grid gap-2.5">
      {chat.map((line, index) => {
        const isKept = index === keptLine;
        return (
          <li
            key={line}
            className={combineClassNames(
              "flex w-fit max-w-[92%] flex-wrap items-center gap-x-5 gap-y-1 rounded-md px-4 py-2.5",
              index % 2 === 0 && "ml-auto",
              isKept
                ? "bg-accent-panel"
                : "bg-background text-muted-foreground",
            )}
          >
            {isKept ? (
              <HighlightedText colour="var(--accent)">
                {line}
              </HighlightedText>
            ) : (
              line
            )}
            {isKept ? (
              <span className="font-mono text-xs text-accent">
                {kept}
              </span>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
