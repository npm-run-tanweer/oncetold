"use client";

import Link from "next/link";
import { RadioGroup } from "radix-ui";
import { useState } from "react";

import { useServiceDetails } from "@/browser/service-details";
import { CodeWindow } from "@/components/code/code-window";
import { TerminalSession } from "@/components/code/terminal-session";
import { CopyField } from "@/components/copy/copy-field";
import { combineClassNames } from "@/components/helpers/combine-class-names";
import { SectionHeading } from "@/components/page/section-heading";
import { sectionWidthStyle } from "@/components/page/section-styles";
import { publicPages } from "@/configuration/public-pages";

import {
  terminalLessons,
  terminalTexts,
} from "../content/terminal";

/** Everything the command line tool can do, played back. */
export function TerminalSection() {
  const { addOn } = useServiceDetails();
  const [lessonKey, setLessonKey] = useState("tell");
  const lesson = terminalLessons.find(
    ({ key }) => key === lessonKey,
  );
  const command = lesson?.lines[0]?.text ?? "";
  return (
    <section
      className={combineClassNames(
        sectionWidthStyle,
        "pt-28 sm:pt-44",
      )}
    >
      <SectionHeading
        title={terminalTexts.title}
        text={terminalTexts.text}
      />
      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-3 sm:mt-14 lg:grid-cols-[5fr_8fr] lg:gap-4">
        <div className="flex flex-col justify-between gap-5">
          <RadioGroup.Root
            aria-label={terminalTexts.choiceLabel}
            value={lessonKey}
            onValueChange={setLessonKey}
            className="grid gap-1"
          >
            {terminalLessons.map(({ key, title, text }) => (
              <RadioGroup.Item
                key={key}
                value={key}
                className="group cursor-pointer rounded-lg border border-transparent px-4 py-2.5 text-left transition-colors duration-150 hover:bg-panel focus-visible:outline-offset-0 data-[state=checked]:border-accent-border data-[state=checked]:bg-accent-panel"
              >
                <span className="block text-lg tracking-[-0.02em] text-muted-foreground transition-colors duration-150 group-hover:text-foreground group-data-[state=checked]:text-foreground">
                  {title}
                </span>
                <span className="block text-[0.9375rem] leading-snug text-muted-foreground">
                  {text}
                </span>
              </RadioGroup.Item>
            ))}
          </RadioGroup.Root>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-4">
            {addOn ? (
              <CopyField
                text={addOn.command}
                label={terminalTexts.copy}
              />
            ) : (
              <p className="text-muted-foreground">
                {terminalTexts.comingSoon}
              </p>
            )}
            <Link
              href={publicPages.commandLine.address}
              className="w-fit rounded-sm underline decoration-border-strong underline-offset-4 hover:decoration-foreground"
            >
              {terminalTexts.reference}
            </Link>
          </div>
        </div>
        <CodeWindow
          title="~/court-app"
          copyText={command}
          copyLabel={terminalTexts.copy}
        >
          <TerminalSession
            key={lessonKey}
            lines={lesson?.lines ?? []}
            className="min-h-88 flex-1 p-5 sm:p-7"
          />
        </CodeWindow>
      </div>
    </section>
  );
}
