"use client";

import { useMutation } from "@tanstack/react-query";
import { type SubmitEvent, useState } from "react";
import { toast } from "sonner";

import { countNouns } from "@/common/text/count-nouns";
import { countCharacters } from "@/common/text/clean-text";
import { Button } from "@/components/user-interface/button";
import {
  Dialog,
  DialogActions,
  DialogClose,
  DialogContent,
} from "@/components/user-interface/dialog";
import { Field } from "@/components/user-interface/field";
import { Select } from "@/components/user-interface/select";
import { Textarea } from "@/components/user-interface/textarea";
import { factKinds } from "@/configuration/fact-kinds";
import { limits } from "@/configuration/limits";
import {
  type Fact,
  FACT_KINDS,
  type FactKind,
  KINDS_ABOUT_PERSON,
} from "@/modules/facts/types/facts.types";

import { countExtraCharacters } from "../helpers/count-extra-characters";
import {
  type FactDestination,
  saveOneFact,
} from "../helpers/save-one-fact";
import { factsRequests } from "../requests/facts.requests";

type EditorTask =
  { fact: Fact } | { destination: FactDestination };

/** Adds a fact, or changes the text or kind of one. */
export function FactEditorDialog({
  isOpen,
  onOpenChange,
  task,
}: {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  task: EditorTask;
}) {
  const isEditing = "fact" in task;
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        title={isEditing ? "Edit this fact" : "Add a fact"}
        description={
          isEditing
            ? "The earlier version stays in the history."
            : "One short statement that will still matter later. Every assistant with access can read it."
        }
      >
        <FactForm
          task={task}
          onDone={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function FactForm({
  task,
  onDone,
}: {
  task: EditorTask;
  onDone: () => void;
}) {
  const fact = "fact" in task ? task.fact : null;
  const isAboutProject = isTaskAboutProject(task);
  // Facts about the person are only of two kinds.
  const kinds: readonly FactKind[] = isAboutProject
    ? FACT_KINDS
    : KINDS_ABOUT_PERSON;
  const [text, setText] = useState(fact?.text ?? "");
  const [kind, setKind] = useState<FactKind>(
    fact?.kind ??
      (isAboutProject ? "decision" : "preference"),
  );
  const change = useMutation({
    mutationFn: async () => {
      if ("fact" in task) {
        const outcome = await factsRequests.edit(
          task.fact.id,
          text,
          kind,
        );
        return outcome.wasAlreadyKnown;
      }
      const result = await saveOneFact(
        task.destination,
        text,
        kind,
      );
      return result.status === "already_known";
    },
    meta: { isErrorShownInPlace: true },
    onSuccess: (wasAlreadyKnown) => {
      toast(
        wasAlreadyKnown
          ? "This was already saved, so there is still one."
          : "Saved.",
      );
      onDone();
    },
  });

  const extraCount = countExtraCharacters(text);
  const isBlocked = change.isPending || extraCount > 0;
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    if (!isBlocked) change.mutate();
  };

  return (
    <form onSubmit={submit} className="grid gap-5">
      <Field
        label="Fact"
        hint={`${countCharacters(text)} of ${limits.factCharacters} characters`}
        error={
          extraCount > 0
            ? `Too long by ${countNouns(extraCount, "character")}.`
            : change.error?.message
        }
      >
        {(control) => (
          <Textarea
            {...control}
            required
            autoFocus
            rows={4}
            value={text}
            onChange={(event) =>
              setText(event.target.value)
            }
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                (event.ctrlKey || event.metaKey)
              ) {
                event.currentTarget.form?.requestSubmit();
              }
            }}
          />
        )}
      </Field>
      <Field
        label="Kind"
        hint={factKinds[kind].explanation}
      >
        {(control) => (
          <Select
            {...control}
            value={kind}
            onValueChange={(value) =>
              setKind(value as FactKind)
            }
            options={kinds.map((option) => ({
              value: option,
              label: factKinds[option].name,
            }))}
          />
        )}
      </Field>
      <DialogActions>
        <DialogClose asChild>
          <Button variant="outline">Cancel</Button>
        </DialogClose>
        <Button type="submit" disabled={isBlocked}>
          {change.isPending ? "Saving…" : "Save"}
        </Button>
      </DialogActions>
    </form>
  );
}

function isTaskAboutProject(task: EditorTask): boolean {
  return "fact" in task
    ? task.fact.projectId !== null
    : "projectId" in task.destination;
}
