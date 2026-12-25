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
import { useSpaces } from "@/features/spaces/hooks/use-spaces";
import type { Project } from "@/modules/projects/types/projects.types";

import { projectsRequests } from "../requests/projects.requests";

/** Takes a project and all its facts to another space. */
export function MoveProjectDialog({
  project,
  isOpen,
  onOpenChange,
}: {
  project: Project;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        title="Move to another space"
        description={`“${project.name}” goes with all its facts and history. From then on, only assistants with access to the new space can read it.`}
      >
        <MoveProjectForm
          project={project}
          onDone={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function MoveProjectForm({
  project,
  onDone,
}: {
  project: Project;
  onDone: () => void;
}) {
  const { data: spaces = [] } = useSpaces();
  const [spaceId, setSpaceId] = useState("");
  const move = useMutation({
    mutationFn: () =>
      projectsRequests.move(project.id, spaceId),
    meta: { isErrorShownInPlace: true },
    onSuccess: ({ spaceName }) => {
      toast(`Moved to ${spaceName}.`);
      onDone();
    },
  });
  const otherSpaces = spaces.filter(
    (space) => space.id !== project.spaceId,
  );
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    move.mutate();
  };
  return (
    <form onSubmit={submit} className="grid gap-5">
      <Field
        label="Space"
        hint={
          otherSpaces.length === 0
            ? "You have only one space. Add another on the home page first."
            : undefined
        }
        error={move.error?.message}
      >
        {(control) => (
          <Select
            {...control}
            value={spaceId}
            onValueChange={setSpaceId}
            placeholder="Choose a space"
            disabled={otherSpaces.length === 0}
            options={otherSpaces.map((space) => ({
              value: space.id,
              label: space.name,
            }))}
          />
        )}
      </Field>
      <DialogActions>
        <DialogClose asChild>
          <Button variant="outline">Cancel</Button>
        </DialogClose>
        <Button
          type="submit"
          disabled={!spaceId || move.isPending}
        >
          {move.isPending ? "Moving…" : "Move project"}
        </Button>
      </DialogActions>
    </form>
  );
}
