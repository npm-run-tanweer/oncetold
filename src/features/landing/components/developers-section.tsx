"use client";

import Link from "next/link";
import { useState } from "react";

import { useServiceDetails } from "@/browser/service-details";
import { CodeWindow } from "@/components/code/code-window";
import { HighlightedCode } from "@/components/code/highlighted-code";
import { combineClassNames } from "@/components/helpers/combine-class-names";
import { SectionHeading } from "@/components/page/section-heading";
import { sectionWidthStyle } from "@/components/page/section-styles";
import { FlatShape } from "@/components/shapes/flat-shape";
import { pageShapes } from "@/components/shapes/flat-shapes";
import { SegmentedChoice } from "@/components/user-interface/segmented-choice";
import { publicPages } from "@/configuration/public-pages";

import {
  createCodeExamples,
  DEVELOPER_LINKS,
  developersTexts,
} from "../content/developers";

const codeStyle =
  "flex-1 overflow-x-auto p-5 font-mono text-[0.8125rem] leading-[1.75] whitespace-pre sm:p-6 sm:text-sm sm:leading-[1.75] lg:min-h-84";

/** What you send, what comes back, and where to read on. */
export function DevelopersSection() {
  const { connectorUrl } = useServiceDetails();
  const examples = createCodeExamples(connectorUrl);
  const [exampleKey, setExampleKey] =
    useState("claude-code");
  const example =
    examples.find(({ key }) => key === exampleKey) ??
    examples[0];
  return (
    <section
      className={combineClassNames(
        sectionWidthStyle,
        "pt-28 sm:pt-44",
      )}
    >
      <SectionHeading
        title={developersTexts.title}
        text={developersTexts.text}
      />
      <SegmentedChoice
        label={developersTexts.choiceLabel}
        value={exampleKey}
        onValueChange={setExampleKey}
        options={examples.map(({ key, label }) => ({
          value: key,
          label,
        }))}
        className="mt-10 sm:mt-14"
      />
      <div className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-[7fr_5fr]">
        <CodeWindow
          title={example?.label}
          copyText={example?.code}
          copyLabel={developersTexts.copy}
        >
          <pre tabIndex={0} className={codeStyle}>
            <code>
              <HighlightedCode
                code={example?.code ?? ""}
                language={
                  example?.key === "tool" ? "json" : "shell"
                }
              />
            </code>
          </pre>
        </CodeWindow>
        <CodeWindow
          title={developersTexts.answer}
          className="bg-background"
        >
          <div
            aria-live="polite"
            className={combineClassNames(
              codeStyle,
              "whitespace-pre-wrap text-muted-foreground",
            )}
          >
            <HighlightedCode
              code={example?.answer ?? ""}
              language="text"
            />
          </div>
        </CodeWindow>
      </div>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {DEVELOPER_LINKS.map((key) => (
          <li key={key}>
            <Link
              href={publicPages[key].address}
              className="flex h-full items-center gap-3.5 rounded-lg border px-5 py-4.5 transition-colors duration-150 hover:border-accent-border hover:bg-accent-panel"
            >
              <FlatShape
                shape={pageShapes[key]}
                className="size-5 text-accent"
              />
              {publicPages[key].name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
