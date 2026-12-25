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

/** Compact interactive terminal walkthrough. */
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
        "pt-20 sm:pt-28",
      )}
    >
      <SectionHeading
        title={terminalTexts.title}
        text={terminalTexts.text}
      />
      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-3 sm:mt-10 lg:grid-cols-[5fr_8fr] lg:gap-4">
        <div className="flex flex-col justify-between gap-4">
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
                className="group cursor-pointer rounded-lg border border-transparent px-3.5 py-2 text-left transition-colors duration-150 hover:bg-panel focus-visible:outline-offset-0 data-[state=checked]:border-accent-border data-[state=checked]:bg-accent-panel"
              >
                <span className="block text-sm tracking-[-0.01em] text-muted-foreground transition-colors duration-150 group-hover:text-foreground group-data-[state=checked]:text-foreground">
                  {title}
                </span>
                <span className="block text-xs leading-snug text-muted-foreground">
                  {text}
                </span>
              </RadioGroup.Item>
            ))}
          </RadioGroup.Root>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-3.5">
            {addOn ? (
              <CopyField
                text={addOn.command}
                label={terminalTexts.copy}
              />
            ) : (
              <p className="text-xs text-muted-foreground">
                {terminalTexts.comingSoon}
              </p>
            )}
            <Link
              href={publicPages.commandLine.address}
              className="w-fit rounded-sm text-xs underline decoration-border-strong underline-offset-4 hover:decoration-foreground"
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
            className="min-h-68 flex-1 p-4 sm:p-5"
          />
        </CodeWindow>
      </div>
    </section>
  );
}
