"use client";

import { useMutation } from "@tanstack/react-query";
import { type SubmitEvent, useState } from "react";

import { CopyField } from "@/components/copy/copy-field";
import { Button } from "@/components/user-interface/button";
import { Field } from "@/components/user-interface/field";
import { Input } from "@/components/user-interface/input";
import { Skeleton } from "@/components/user-interface/skeleton";
import { limits } from "@/configuration/limits";
import { useSpaces } from "@/features/spaces/hooks/use-spaces";

import {
  type AccessChoices,
  createFirstChoices,
  listChosenAccess,
} from "../helpers/space-access";
import { connectionsRequests } from "../requests/connections.requests";
import { SpaceAccessEditor } from "./space-access-editor";

/** Makes a key for the add-on and shows it one time. */
export function SessionKeyForm({
  assistantName,
}: {
  assistantName: string;
}) {
  const { data: spaces } = useSpaces();
  const [label, setLabel] = useState(
    `${assistantName} add-on`,
  );
  const [changedChoices, setChangedChoices] =
    useState<AccessChoices | null>(null);
  const creation = useMutation({
    mutationFn: ({ spaceIds }: { spaceIds: string[] }) =>
      connectionsRequests.createSessionKey(label, spaceIds),
    meta: { isErrorShownInPlace: true },
  });

  if (creation.data) {
    return (
      <div role="status" className="grid gap-2">
        <CopyField
          text={creation.data.key}
          label="Copy the key"
        />
        <p className="text-sm leading-relaxed text-muted-foreground">
          Copy it now. It isn&apos;t shown again. You can
          remove it under Connections, where it is called{" "}
          {creation.data.connection.label}.
        </p>
      </div>
    );
  }
  if (!spaces) return <Skeleton className="h-52" />;

  const choices =
    changedChoices ?? createFirstChoices(spaces);
  const spaceIds = listChosenAccess(choices).map(
    ({ spaceId }) => spaceId,
  );
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    creation.mutate({ spaceIds });
  };
  return (
    <form
      onSubmit={submit}
      className="grid gap-5 rounded-lg border p-5"
    >
      <Field
        label="Name of the key"
        error={creation.error?.message}
      >
        {(control) => (
          <Input
            {...control}
            required
            autoComplete="off"
            maxLength={limits.connectionLabelCharacters}
            value={label}
            onChange={(event) =>
              setLabel(event.target.value)
            }
          />
        )}
      </Field>
      <SpaceAccessEditor
        isReadOnly
        spaces={spaces}
        choices={choices}
        onChange={setChangedChoices}
      />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button
          type="submit"
          disabled={
            creation.isPending || spaceIds.length === 0
          }
        >
          {creation.isPending ? "Making it…" : "Make a key"}
        </Button>
        {spaceIds.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Pick at least one space.
          </p>
        ) : null}
      </div>
    </form>
  );
}
