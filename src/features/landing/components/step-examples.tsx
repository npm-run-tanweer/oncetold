"use client";

import { Check, RotateCcw } from "runeicons-react";
import Link from "next/link";
import { type ReactNode, useState } from "react";

import { useServiceDetails } from "@/browser/service-details";
import { AssistantLogo } from "@/components/assistants/assistant-logo";
import { SourceName } from "@/components/assistants/source-name";
import { CopyButton } from "@/components/copy/copy-button";
import { combineClassNames } from "@/components/helpers/combine-class-names";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/user-interface/button";
import {
  type AssistantKey,
  assistants,
} from "@/configuration/assistants";
import { product } from "@/configuration/product";
import { websitePages } from "@/configuration/website-pages";

import {
  askExample,
  checkExample,
  connectExample,
  type StepKey,
  talkExample,
} from "../content/steps";
import { ChatExample } from "./chat-example";
import { HighlightedText } from "@/components/assistants/highlighted-text";

const ASSISTANT_KEYS = Object.keys(
  assistants,
) as AssistantKey[];

const EXAMPLES: Record<StepKey, () => ReactNode> = {
  connect: ConnectExample,
  talk: TalkExample,
  ask: AskExample,
  check: CheckExample,
};

export function StepExample({
  stepKey,
}: {
  stepKey: StepKey;
}) {
  const Example = EXAMPLES[stepKey];
  return <Example />;
}

/** The form that assistants ask for, with our address. */
function ConnectExample() {
  const { connectorUrl } = useServiceDetails();
  return (
    <div className="grid gap-5 rounded-lg border bg-background p-5 sm:p-7">
      <p className="border-b pb-4">
        {connectExample.title}
      </p>
      <dl className="grid gap-4">
        <div className="grid gap-1.5">
          <dt className="text-sm text-muted-foreground">
            {connectExample.name}
          </dt>
          <dd className="rounded-md bg-panel px-4 py-2.5">
            {product.name}
          </dd>
        </div>
        <div className="grid gap-1.5">
          <dt className="text-sm text-muted-foreground">
            {connectExample.address}
          </dt>
          <dd className="flex items-center gap-2 rounded-md bg-panel py-1 pr-1 pl-4">
            <span className="min-w-0 flex-1 font-mono text-sm wrap-anywhere">
              {connectorUrl}
            </span>
            <CopyButton
              text={connectorUrl}
              label={connectExample.copyAddress}
              isIconOnly
              variant="ghost"
              size="icon"
            />
          </dd>
        </div>
        <div className="grid gap-2">
          <dt className="text-sm text-muted-foreground">
            {connectExample.spaces}
          </dt>
          <dd>
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {connectExample.spaceChoices.map(
                ({ name, isOpen }) => (
                  <li
                    key={name}
                    className={combineClassNames(
                      "flex items-center gap-2 text-[0.9375rem]",
                      !isOpen && "text-muted-foreground",
                    )}
                  >
                    <span
                      aria-hidden
                      className={combineClassNames(
                        "inline-flex size-5 items-center justify-center rounded-md border",
                        isOpen
                          ? "border-foreground bg-foreground text-background"
                          : "border-border-strong",
                      )}
                    >
                      {isOpen ? (
                        <Icon of={Check} size={14} />
                      ) : null}
                    </span>
                    {name}
                  </li>
                ),
              )}
            </ul>
          </dd>
        </div>
      </dl>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t pt-4">
        <p className="text-sm text-muted-foreground">
          {connectExample.guides}
        </p>
        <ul className="-mr-2 flex">
          {ASSISTANT_KEYS.map((key) => (
            <li key={key}>
              <Link
                href={websitePages.publicGuide(key)}
                aria-label={assistants[key].name}
                className="inline-flex size-10 items-center justify-center rounded-full transition-colors duration-150 hover:bg-panel-strong"
              >
                <AssistantLogo
                  assistantKey={key}
                  className="size-5"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function TalkExample() {
  return (
    <ChatExample
      assistantKey="claude"
      question={talkExample.question}
      activity={talkExample.activity}
    >
      {talkExample.answer}
    </ChatExample>
  );
}

function AskExample() {
  return (
    <ChatExample
      assistantKey="chatgpt"
      note={askExample.day}
      question={askExample.question}
      activity={askExample.activity}
    >
      {askExample.answerStart}
      <HighlightedText colour={assistants.claude.colour}>
        {askExample.answerFact}
      </HighlightedText>
      {askExample.answerEnd}
    </ChatExample>
  );
}

/** The same fact on the website, with an undo that works. */
function CheckExample() {
  const [isUndone, setIsUndone] = useState(false);
  const { newFact, oldFact } = checkExample;
  const fact = isUndone ? oldFact : newFact;
  const claude = assistants.claude.name;
  return (
    <div className="grid gap-4 rounded-lg border bg-background p-5 sm:p-7">
      <div className="border-b pb-4">
        <p className="text-sm text-muted-foreground">
          {checkExample.place}
        </p>
        <p className="text-2xl tracking-[-0.035em]">
          {checkExample.project}
        </p>
      </div>
      <p className="text-sm text-muted-foreground">
        {checkExample.kind}
      </p>
      <p
        aria-live="polite"
        className="min-h-[2.6em] text-xl leading-[1.3] sm:text-2xl sm:leading-[1.3]"
      >
        {fact.text}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          <SourceName label={claude} /> {fact.savedOn}
        </p>
        <Button
          variant={isUndone ? "outline" : "default"}
          onClick={() => setIsUndone(!isUndone)}
        >
          {isUndone ? null : (
            <Icon of={RotateCcw} size={16} />
          )}
          {isUndone
            ? checkExample.again
            : checkExample.undo}
        </Button>
      </div>
      <p className="min-h-[1.5em] border-t pt-4 text-[0.9375rem] text-muted-foreground">
        {isUndone ? (
          checkExample.undone
        ) : (
          <>
            {checkExample.history}: <s>{oldFact.text}</s>
          </>
        )}
      </p>
    </div>
  );
}
