"use client";

import { GeistPixelSquare } from "geist/font/pixel/square";
import Link from "next/link";

import { useServiceDetails } from "@/browser/service-details";
import { AssistantLogo } from "@/components/assistants/assistant-logo";
import { HighlightedCode } from "@/components/code/highlighted-code";
import { CopyButton } from "@/components/copy/copy-button";
import { combineClassNames } from "@/components/helpers/combine-class-names";
import { RibbonField } from "@/components/ribbons/ribbon-field";
import { PrimaryButton } from "@/components/user-interface/primary-button";
import {
  type AssistantKey,
  assistants,
} from "@/configuration/assistants";
import { websitePages } from "@/configuration/website-pages";
import { callsToAction } from "@/features/website-frame/content/frame-texts";

import { openingTexts } from "../content/opening";

const ASSISTANT_KEYS = Object.keys(
  assistants,
) as AssistantKey[];

/** One full screen: what it is, and what to do next. */
export function OpeningSection() {
  const { addOn } = useServiceDetails();
  const { createAccount } = callsToAction;
  return (
    <section className="flex min-h-svh flex-col">
      <div className="relative grid flex-1 place-items-center overflow-hidden px-5 pt-24 pb-10">
        <RibbonField />
        <div
          data-quiet
          className="relative grid justify-items-center gap-7 px-2 py-6 text-center"
        >
          <h1
            className={combineClassNames(
              GeistPixelSquare.className,
              "text-[clamp(2.35rem,min(6.6vw,13svh),6.75rem)] leading-[1.02] tracking-[-0.045em]",
            )}
          >
            {openingTexts.title.map((line) => (
              <span
                key={line}
                className="block overflow-hidden px-[0.06em] pb-[0.12em] not-last:-mb-[0.12em]"
              >
                <span className="opening-line block">
                  {line}
                </span>
              </span>
            ))}
          </h1>
          <p className="max-w-[35rem] text-lg leading-relaxed text-muted-foreground">
            {openingTexts.text}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <PrimaryButton
              address={createAccount.address}
              size="large"
            >
              {createAccount.label}
            </PrimaryButton>
            {addOn ? (
              <OpeningCommand
                command={`${addOn.command} login`}
              />
            ) : null}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-9 gap-y-3 border-t px-5 py-4.5 lg:justify-between lg:px-12">
        <p className="font-mono text-xs text-muted-foreground max-sm:w-full max-sm:text-center">
          {openingTexts.worksWith}
        </p>
        <ul className="contents">
          {ASSISTANT_KEYS.map((key) => (
            <li key={key}>
              <Link
                href={websitePages.publicGuide(key)}
                className="flex items-center gap-2.5 rounded-md text-muted-foreground transition-colors duration-150 hover:text-foreground"
              >
                <AssistantLogo
                  assistantKey={key}
                  className="size-4.5"
                />
                {assistants[key].name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The first command, for people who live in a terminal. */
function OpeningCommand({ command }: { command: string }) {
  return (
    <p className="flex h-14 items-center gap-3 rounded-md border bg-panel pr-2 pl-5 font-mono text-sm">
      <span>
        <span
          aria-hidden
          className="text-muted-foreground select-none"
        >
          {"$ "}
        </span>
        <HighlightedCode code={command} language="shell" />
      </span>
      <CopyButton
        text={command}
        label={openingTexts.copyCommand}
        isIconOnly
        variant="ghost"
        size="icon"
      />
    </p>
  );
}
