"use client";

import { type SubmitEvent, useState } from "react";

import { CopyField } from "@/components/copy/copy-field";
import { Button } from "@/components/user-interface/button";
import { Field } from "@/components/user-interface/field";
import { SegmentedChoice } from "@/components/user-interface/segmented-choice";
import { Textarea } from "@/components/user-interface/textarea";
import {
  assistants,
  CHAT_ASSISTANTS,
} from "@/configuration/assistants";

import { importTexts } from "../content/import-texts";
import type { ImportedLine } from "../helpers/save-lines";
import {
  isLikelyPreference,
  splitIntoLines,
} from "../helpers/split-into-lines";

const OTHER_ASSISTANT = "another assistant";

const ASSISTANT_OPTIONS = [
  ...CHAT_ASSISTANTS.map((key) => ({
    value: assistants[key].name as string,
    label: assistants[key].name as string,
  })),
  { value: OTHER_ASSISTANT, label: "Another" },
];

/** Takes the text from an assistant and splits it. */
export function PasteForm({
  onSplit,
}: {
  onSplit: (
    assistantName: string,
    lines: ImportedLine[],
  ) => void;
}) {
  const [assistantName, setAssistantName] =
    useState<string>(assistants.chatgpt.name);
  const [text, setText] = useState("");
  const [problem, setProblem] = useState<string | null>(
    null,
  );
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    const lines = splitIntoLines(text);
    if (lines.length === 0) {
      setProblem(
        "There is no line with a statement in it.",
      );
      return;
    }
    onSplit(
      assistantName,
      lines.map((line, id) => ({
        id,
        text: line,
        kind: isLikelyPreference(line)
          ? "preference"
          : "background",
        isTicked: false,
      })),
    );
  };
  return (
    <form
      onSubmit={submit}
      className="grid max-w-3xl gap-10"
    >
      <section className="grid gap-3">
        <h2 className="text-lg">Which assistant?</h2>
        <SegmentedChoice
          label="Which assistant?"
          options={ASSISTANT_OPTIONS}
          value={assistantName}
          onValueChange={setAssistantName}
        />
      </section>
      <section className="grid gap-3">
        <h2 className="text-lg">
          Ask it for what it knows
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Send this in a new chat, or open its memory page
          and copy the text from there.
        </p>
        <CopyField
          text={importTexts.prompt}
          label="Copy the question"
          isProse
        />
      </section>
      <section className="grid gap-4">
        <Field
          label="Paste the answer here"
          error={problem}
        >
          {(control) => (
            <Textarea
              {...control}
              required
              className="max-h-96 min-h-52"
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                setProblem(null);
              }}
            />
          )}
        </Field>
        <Button
          type="submit"
          size="large"
          className="w-fit"
          disabled={!text.trim()}
        >
          Split into lines
        </Button>
      </section>
    </form>
  );
}
