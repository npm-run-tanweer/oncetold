"use client";

import { countNouns } from "@/common/text/count-nouns";
import { Checkbox } from "@/components/user-interface/checkbox";
import { Select } from "@/components/user-interface/select";
import { Textarea } from "@/components/user-interface/textarea";
import { factKinds } from "@/configuration/fact-kinds";
import { countExtraCharacters } from "@/features/facts/helpers/count-extra-characters";
import {
  FACT_KINDS,
  type FactKind,
  KINDS_ABOUT_PERSON,
} from "@/modules/facts/types/facts.types";

import {
  findKindAboutPerson,
  type ImportedLine,
} from "../helpers/save-lines";

/** One statement to tick, correct and sort. */
export function LineRow({
  line,
  isAboutPerson,
  onChange,
}: {
  line: ImportedLine;
  isAboutPerson: boolean;
  onChange: (changes: Partial<ImportedLine>) => void;
}) {
  const { text, kind, isTicked, problem } = line;
  const problemId = `line-${line.id}-problem`;
  const kinds: readonly FactKind[] = isAboutPerson
    ? KINDS_ABOUT_PERSON
    : FACT_KINDS;
  const extraCount = countExtraCharacters(text);
  const message =
    extraCount > 0
      ? `Too long by ${countNouns(extraCount, "character")}.`
      : problem;
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 border-t py-3 sm:grid-cols-[auto_minmax(0,1fr)_10rem] sm:gap-x-4">
      <Checkbox
        className="mt-3"
        aria-label={text}
        checked={isTicked}
        onCheckedChange={(checked) =>
          onChange({ isTicked: checked === true })
        }
      />
      <div className="grid gap-1.5">
        <Textarea
          rows={1}
          aria-label="Text"
          aria-invalid={message ? true : undefined}
          aria-describedby={message ? problemId : undefined}
          className="min-h-11 resize-none border-transparent"
          value={text}
          onChange={(event) =>
            onChange({
              text: event.target.value,
              problem: undefined,
            })
          }
        />
        {message ? (
          <p
            id={problemId}
            className="px-3.5 text-sm text-destructive"
          >
            {message}
          </p>
        ) : null}
      </div>
      <Select
        aria-label="Kind"
        className="col-start-2 sm:col-start-auto"
        value={
          isAboutPerson ? findKindAboutPerson(kind) : kind
        }
        onValueChange={(value) =>
          onChange({ kind: value as FactKind })
        }
        options={kinds.map((option) => ({
          value: option,
          label: factKinds[option].name,
        }))}
      />
    </li>
  );
}
