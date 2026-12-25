"use client";

import { useState } from "react";

import { CodeWindow } from "@/components/code/code-window";
import { SegmentedChoice } from "@/components/user-interface/segmented-choice";

import { documentationTexts } from "../content/documentation-texts";
import type { CodeSample } from "../types/documentation.types";
import { CodeText } from "./code-block";

/** What a program sends, and next to it what comes back. */
export function Exchange({
  requests,
  answer,
}: {
  requests: CodeSample[];
  answer: CodeSample;
}) {
  const [chosenLabel, setChosenLabel] = useState(
    requests[0]?.label ?? "",
  );
  const request = requests.find(
    ({ label }) => label === chosenLabel,
  );
  if (!request) return null;
  return (
    <div className="@container">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-2 @3xl:grid-cols-2">
        <CodeWindow
          title={
            requests.length > 1 ? (
              <SegmentedChoice
                size="small"
                label={documentationTexts.language}
                value={chosenLabel}
                onValueChange={setChosenLabel}
                options={requests.map(({ label }) => ({
                  value: label,
                  label,
                }))}
                className="-ml-2.5 border-0 bg-transparent p-0 font-mono"
              />
            ) : (
              request.label
            )
          }
          copyText={request.code}
          copyLabel={`${documentationTexts.copyCode}: ${request.label}`}
        >
          <CodeText
            code={request.code}
            language={request.language}
          />
        </CodeWindow>
        <CodeWindow
          title={answer.label}
          className="bg-background"
        >
          <CodeText
            code={answer.code}
            language={answer.language}
          />
        </CodeWindow>
      </div>
    </div>
  );
}
