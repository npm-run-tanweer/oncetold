"use client";

import {
  type ReactNode,
  type SubmitEvent,
  useState,
} from "react";

import { Button } from "@/components/user-interface/button";
import {
  DialogActions,
  DialogClose,
} from "@/components/user-interface/dialog";
import { Field } from "@/components/user-interface/field";
import { Input } from "@/components/user-interface/input";
import { Textarea } from "@/components/user-interface/textarea";
import { limits } from "@/configuration/limits";
import type { NewProject } from "@/modules/projects/types/projects.types";

import { readNicknames } from "../helpers/read-nicknames";

const EMPTY_PROJECT: NewProject = {
  name: "",
  description: "",
  nicknames: [],
};

/** The name, description and nicknames of a project. */
export function ProjectDetailsForm({
  details = EMPTY_PROJECT,
  submitLabel,
  isPending,
  error,
  children,
  onSubmit,
}: {
  details?: NewProject;
  submitLabel: string;
  isPending: boolean;
  error?: string | undefined;
  /** Shown above the buttons, for a question about it. */
  children?: ReactNode;
  onSubmit: (details: NewProject) => void;
}) {
  const [name, setName] = useState(details.name);
  const [description, setDescription] = useState(
    details.description,
  );
  const [nicknames, setNicknames] = useState(
    details.nicknames.join("\n"),
  );
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    onSubmit({
      name,
      description,
      nicknames: readNicknames(nicknames),
    });
  };
  return (
    <form onSubmit={submit} className="grid gap-5">
      <Field label="Name" error={error}>
        {(control) => (
          <Input
            {...control}
            required
            autoFocus
            autoComplete="off"
            maxLength={limits.projectNameCharacters}
            value={name}
            onChange={(event) =>
              setName(event.target.value)
            }
          />
        )}
      </Field>
      <Field
        label="What it is, in one line"
        hint="Optional. Every assistant sees it first."
      >
        {(control) => (
          <Input
            {...control}
            autoComplete="off"
            maxLength={limits.projectDescriptionCharacters}
            value={description}
            onChange={(event) =>
              setDescription(event.target.value)
            }
          />
        )}
      </Field>
      <Field
        label="Other names for it"
        hint={`Optional. Up to ${limits.nicknamesPerProject}, one on each line, so that "the court app" finds it too.`}
      >
        {(control) => (
          <Textarea
            {...control}
            rows={2}
            className="min-h-18"
            value={nicknames}
            onChange={(event) =>
              setNicknames(event.target.value)
            }
          />
        )}
      </Field>
      {children}
      <DialogActions>
        <DialogClose asChild>
          <Button variant="outline">Cancel</Button>
        </DialogClose>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving…" : submitLabel}
        </Button>
      </DialogActions>
    </form>
  );
}
