"use client";

import { RadioGroup } from "radix-ui";
import { useState } from "react";

import { SourceName } from "@/components/assistants/source-name";
import { combineClassNames } from "@/components/helpers/combine-class-names";
import { assistants } from "@/configuration/assistants";
import { factKinds } from "@/configuration/fact-kinds";
import type { FactKind } from "@/modules/facts/types/facts.types";

import {
  keptFactExamples,
  keptFactsTexts,
} from "../content/kept-facts";
import { HighlightedText } from "@/components/assistants/highlighted-text";
import {
  sectionTextStyle,
  sectionTitleStyle,
  sectionWidthStyle,
} from "@/components/page/section-styles";

/** Shows which sentence of a chat becomes a fact. */
export function KeptFactsSection() {
  const [kind, setKind] = useState<FactKind>(
    keptFactExamples[0].kind,
  );
  const example =
    keptFactExamples.find(
      (candidate) => candidate.kind === kind,
    ) ?? keptFactExamples[0];
  const { name, colour } = assistants[example.assistant];
  return (
    <section
      className={combineClassNames(
        sectionWidthStyle,
        "mt-28 grid gap-12 sm:mt-40 lg:grid-cols-[5fr_7fr] lg:gap-16",
      )}
    >
      <div className="flex flex-col justify-between gap-12">
        <div className="grid gap-6">
          <h2 className={sectionTitleStyle}>
            {keptFactsTexts.title}
          </h2>
          <p className={sectionTextStyle}>
            {keptFactsTexts.text}
          </p>
        </div>
        <RadioGroup.Root
          aria-label={keptFactsTexts.kindsLabel}
          value={kind}
          onValueChange={(next) =>
            setKind(next as FactKind)
          }
          className="grid"
        >
          {keptFactExamples.map((candidate) => (
            <RadioGroup.Item
              key={candidate.kind}
              value={candidate.kind}
              className="group cursor-pointer border-t py-3.5 text-left transition-colors duration-200 last:border-b focus-visible:outline-offset-0"
            >
              <span className="block text-lg text-muted-foreground transition-colors duration-200 group-hover:text-foreground group-data-[state=checked]:text-foreground">
                {factKinds[candidate.kind].name}
              </span>
              <span className="hidden pt-0.5 text-[0.9375rem] text-muted-foreground group-data-[state=checked]:block">
                {factKinds[candidate.kind].explanation}
              </span>
            </RadioGroup.Item>
          ))}
        </RadioGroup.Root>
      </div>

      <div className="flex flex-col rounded-xl bg-panel p-3 sm:p-4">
        <div className="flex flex-1 flex-col p-4 sm:p-8">
          <p className="text-[0.9375rem]">
            {keptFactsTexts.conversation}{" "}
            <SourceName label={name} />
          </p>
          <ol
            key={example.kind}
            className="mt-8 flex flex-1 flex-col justify-evenly gap-4 text-xl leading-snug sm:text-2xl"
          >
            {example.lines.map((line, index) => (
              <li
                key={line.text}
                className={combineClassNames(
                  "landing-step max-w-[24ch] sm:max-w-[32ch]",
                  index % 2 === 0
                    ? "ml-auto text-right"
                    : "",
                  line.isNews
                    ? ""
                    : "text-muted-foreground",
                )}
                style={
                  {
                    "--order": index * 0.35,
                  } as React.CSSProperties
                }
              >
                {line.isNews ? (
                  <HighlightedText colour={colour}>
                    {line.text}
                  </HighlightedText>
                ) : (
                  line.text
                )}
              </li>
            ))}
          </ol>
        </div>
        <div
          key={example.fact}
          className="rounded-lg bg-background p-5 sm:p-8"
        >
          <p className="text-[0.9375rem] text-muted-foreground">
            {keptFactsTexts.kept}
          </p>
          <p className="mt-3 min-h-[2.4em] text-[1.75rem] leading-[1.15] tracking-[-0.04em] sm:text-[2.25rem]">
            {example.fact}
          </p>
        </div>
      </div>
    </section>
  );
}
