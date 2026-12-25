"use client";

import { useMutation } from "@tanstack/react-query";
import { Plus } from "runeicons-react";
import { useState } from "react";
import { toast } from "sonner";

import { countNouns } from "@/common/text/count-nouns";
import { Icon } from "@/components/icons/icon";
import { EmptyState } from "@/components/page/empty-state";
import { Button } from "@/components/user-interface/button";
import { Checkbox } from "@/components/user-interface/checkbox";
import { Field } from "@/components/user-interface/field";
import { Select } from "@/components/user-interface/select";
import { limits } from "@/configuration/limits";
import { countExtraCharacters } from "@/features/facts/helpers/count-extra-characters";
import { useProjects } from "@/features/projects/hooks/use-projects";
import { useSpaces } from "@/features/spaces/hooks/use-spaces";
import type { Project } from "@/modules/projects/types/projects.types";
import type { Space } from "@/modules/spaces/types/spaces.types";

import {
  type ImportedLine,
  saveLines,
} from "../helpers/save-lines";
import { LineRow } from "./line-row";

/** Files the ticked lines under one place at a time. */
export function LinePicker({
  assistantName,
  lines,
  waitingCount,
  onLinesChange,
  onStartAgain,
}: {
  assistantName: string;
  lines: ImportedLine[];
  /** Lines that move up once there is room for them. */
  waitingCount: number;
  onLinesChange: (lines: ImportedLine[]) => void;
  onStartAgain: () => void;
}) {
  const { data: spaces = [] } = useSpaces();
  const { data: projects = [] } = useProjects();
  const [destination, setDestination] = useState("");
  const isAboutPerson = spaces.some(
    ({ id }) => id === destination,
  );
  const tickedLines = lines.filter((line) => line.isTicked);
  const areAllTicked = tickedLines.length === lines.length;
  const save = useMutation({
    mutationFn: () =>
      saveLines(
        tickedLines,
        isAboutPerson
          ? { aboutPersonInSpaceId: destination }
          : { projectId: destination },
        assistantName,
      ),
    onSuccess: ({ savedIds, problems }) => {
      onLinesChange(
        lines
          .filter(({ id }) => !savedIds.has(id))
          .map((line) => ({
            ...line,
            problem: problems.get(line.id),
          })),
      );
      toast(`Saved ${countNouns(savedIds.size, "line")}.`, {
        description:
          problems.size > 0
            ? `${countNouns(problems.size, "line")} couldn't be saved. The reason is next to each.`
            : undefined,
      });
    },
  });

  if (lines.length === 0) {
    return (
      <EmptyState
        title="Everything is filed"
        text="All of your assistants with access can read it from now on."
      >
        <Button variant="outline" onClick={onStartAgain}>
          Import more
        </Button>
      </EmptyState>
    );
  }

  const changeLine = (
    id: number,
    changes: Partial<ImportedLine>,
  ) =>
    onLinesChange(
      lines.map((line) =>
        line.id === id ? { ...line, ...changes } : line,
      ),
    );
  const hasLongLine = tickedLines.some(
    ({ text }) => countExtraCharacters(text) > 0,
  );
  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 sm:gap-4">
          <Checkbox
            id="tick-all-lines"
            checked={
              areAllTicked ||
              (tickedLines.length > 0 && "indeterminate")
            }
            onCheckedChange={() =>
              onLinesChange(
                lines.map((line) => ({
                  ...line,
                  isTicked: !areAllTicked,
                })),
              )
            }
          />
          <label
            htmlFor="tick-all-lines"
            className="cursor-pointer text-[0.9375rem] text-muted-foreground"
          >
            {countNouns(lines.length, "line")} from{" "}
            {assistantName}
            {waitingCount > 0
              ? `. ${waitingCount} more follow once these are saved or removed`
              : ""}
          </label>
        </div>
        <Button variant="ghost" onClick={onStartAgain}>
          Start again
        </Button>
      </div>
      <ul className="border-b">
        {lines.map((line) => (
          <LineRow
            key={line.id}
            line={line}
            isAboutPerson={isAboutPerson}
            onChange={(changes) =>
              changeLine(line.id, changes)
            }
          />
        ))}
      </ul>
      <div className="sticky bottom-4 z-10 grid items-end gap-3 rounded-lg border border-border-strong bg-background p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:p-5">
        <Field
          label={`Where do the ticked lines belong?`}
          hint={
            hasLongLine
              ? `Shorten the ticked lines to ${limits.factCharacters} characters first.`
              : undefined
          }
        >
          {(control) => (
            <Select
              {...control}
              placeholder="Choose a project, or about you"
              value={destination}
              onValueChange={setDestination}
              options={createDestinations(spaces, projects)}
            />
          )}
        </Field>
        <Button
          className="h-11"
          disabled={
            save.isPending ||
            tickedLines.length === 0 ||
            !destination ||
            hasLongLine
          }
          onClick={() => save.mutate()}
        >
          <Icon of={Plus} size={16} />
          {save.isPending
            ? "Saving…"
            : `Save ${countNouns(tickedLines.length, "line")}`}
        </Button>
      </div>
    </div>
  );
}

/** A space stands for facts about the person in it. */
function createDestinations(
  spaces: Space[],
  projects: Project[],
) {
  const nameSpace = (name: string) =>
    spaces.length > 1 ? ` (${name})` : "";
  return [
    ...projects
      .filter((project) => project.archivedAt === null)
      .map((project) => ({
        value: project.id,
        label: `${project.name}${nameSpace(project.spaceName)}`,
      })),
    ...spaces.map((space) => ({
      value: space.id,
      label: `About you${nameSpace(space.name)}`,
    })),
  ];
}
