"use client";

import { useMutation } from "@tanstack/react-query";
import { type SubmitEvent, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/user-interface/button";
import {
  Dialog,
  DialogActions,
  DialogClose,
  DialogContent,
} from "@/components/user-interface/dialog";
import { Field } from "@/components/user-interface/field";
import { Select } from "@/components/user-interface/select";
import { createProjectOptions } from "@/features/projects/helpers/create-project-options";
import { useProjects } from "@/features/projects/hooks/use-projects";
import type { Fact } from "@/modules/facts/types/facts.types";

import { factsRequests } from "../requests/facts.requests";

/** Files a fact under another project, in any space. */
export function MoveFactDialog({
  fact,
  isOpen,
  onOpenChange,
}: {
  fact: Fact;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        title="Move to another project"
        description={fact.text}
      >
        <MoveFactForm
          fact={fact}
          onDone={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function MoveFactForm({
  fact,
  onDone,
}: {
  fact: Fact;
  onDone: () => void;
}) {
  const { data: projects = [] } = useProjects();
  const [projectId, setProjectId] = useState("");
  const move = useMutation({
    mutationFn: () =>
      factsRequests.move(fact.id, projectId),
    meta: { isErrorShownInPlace: true },
    onSuccess: () => {
      toast("Moved, with its earlier versions.");
      onDone();
    },
  });
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    move.mutate();
  };
  return (
    <form onSubmit={submit} className="grid gap-5">
      <Field
        label="Project"
        hint="In another space, other assistants may be able to read it."
        error={move.error?.message}
      >
        {(control) => (
          <Select
            {...control}
            value={projectId}
            onValueChange={setProjectId}
            placeholder="Choose a project"
            options={createProjectOptions(
              projects,
              fact.projectId ?? undefined,
            )}
          />
        )}
      </Field>
      <DialogActions>
        <DialogClose asChild>
          <Button variant="outline">Cancel</Button>
        </DialogClose>
        <Button
          type="submit"
          disabled={!projectId || move.isPending}
        >
          {move.isPending ? "Moving…" : "Move"}
        </Button>
      </DialogActions>
    </form>
  );
}
