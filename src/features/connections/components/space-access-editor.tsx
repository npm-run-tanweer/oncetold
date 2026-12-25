"use client";

import {
  SegmentedChoice,
  type SegmentedOption,
} from "@/components/user-interface/segmented-choice";

import type {
  AccessChoice,
  AccessChoices,
} from "../helpers/space-access";

const READING_LEVELS: SegmentedOption<AccessChoice>[] = [
  { value: "none", label: "No access" },
  { value: "read", label: "Read" },
];

const ALL_LEVELS: SegmentedOption<AccessChoice>[] = [
  ...READING_LEVELS,
  { value: "read_and_save", label: "Read and save" },
];

/** Picks what an assistant may do in each space. */
export function SpaceAccessEditor({
  spaces,
  choices,
  onChange,
  isReadOnly = false,
}: {
  spaces: { id: string; name: string }[];
  choices: AccessChoices;
  onChange: (choices: AccessChoices) => void;
  /** The add-on's keys can never save. */
  isReadOnly?: boolean;
}) {
  const showLevel = (
    choice: AccessChoice = "none",
  ): AccessChoice =>
    isReadOnly && choice === "read_and_save"
      ? "read"
      : choice;
  return (
    <ul className="border-b">
      {spaces.map((space) => (
        <li
          key={space.id}
          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t py-3.5"
        >
          <span className="wrap-anywhere">
            {space.name}
          </span>
          <SegmentedChoice
            label={`Access to ${space.name}`}
            size="small"
            options={
              isReadOnly ? READING_LEVELS : ALL_LEVELS
            }
            value={showLevel(choices[space.id])}
            onValueChange={(level) =>
              onChange({ ...choices, [space.id]: level })
            }
          />
        </li>
      ))}
    </ul>
  );
}
