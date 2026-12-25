"use client";

import { useMutation } from "@tanstack/react-query";
import { TriangleAlert } from "runeicons-react";
import { useState } from "react";

import { formatDate } from "@/common/format-dates";
import { SourceName } from "@/components/assistants/source-name";
import { Icon } from "@/components/icons/icon";
import { SinglePageFrame } from "@/components/layout/single-page-frame";
import { Button } from "@/components/user-interface/button";
import { Label } from "@/components/user-interface/label";
import { Select } from "@/components/user-interface/select";
import { SpaceAccessEditor } from "@/features/connections/components/space-access-editor";
import {
  createFirstChoices,
  listChosenAccess,
} from "@/features/connections/helpers/space-access";
import type {
  ApplicationIdentity,
  ApprovalRequest,
} from "@/modules/approvals/types/approvals.types";
import type { Connection } from "@/modules/connections/types/connections.types";

import { approvalsRequests } from "../requests/approvals.requests";

const NEW_CONNECTION = "new";

export function ApprovalForm({
  request,
  signedRequest,
}: {
  request: ApprovalRequest;
  signedRequest: string;
}) {
  const { application, spaces, existingConnections } =
    request;
  const [choices, setChoices] = useState(() =>
    createFirstChoices(spaces),
  );
  const [connectionId, setConnectionId] = useState(
    existingConnections[0]?.id ?? NEW_CONNECTION,
  );
  const chosenAccess = listChosenAccess(choices);
  const answer = useMutation({
    mutationFn: (isAllowed: boolean) =>
      isAllowed
        ? approvalsRequests.approve({
            signedRequest,
            spaces: chosenAccess,
            connectionId:
              connectionId === NEW_CONNECTION
                ? null
                : connectionId,
          })
        : approvalsRequests.refuse(signedRequest),
    meta: { isErrorShownInPlace: true },
    onSuccess: ({ returnAddress }) =>
      location.assign(returnAddress),
  });
  // The page stays as it is until the browser has left it.
  const isBusy = answer.isPending || answer.isSuccess;
  return (
    <SinglePageFrame
      title={`Connect ${application.name}`}
      text={
        <p>
          <SourceName label={application.name} /> on{" "}
          {application.address} asks to use your facts. Pick
          the spaces it may open. You can change this at any
          time.
        </p>
      }
    >
      {application.isRecognised ? null : (
        <UnknownApplication application={application} />
      )}
      <SpaceAccessEditor
        spaces={spaces}
        choices={choices}
        onChange={setChoices}
      />
      {existingConnections.length > 0 ? (
        <ExistingConnectionChoice
          application={application}
          connections={existingConnections}
          value={connectionId}
          onValueChange={setConnectionId}
        />
      ) : null}
      {answer.error ? (
        <p role="alert" className="text-destructive">
          {answer.error.message}
        </p>
      ) : null}
      <div className="grid gap-2">
        <Button
          size="large"
          disabled={isBusy || chosenAccess.length === 0}
          onClick={() => answer.mutate(true)}
        >
          {isBusy ? "One moment…" : "Allow"}
        </Button>
        <Button
          size="large"
          variant="outline"
          disabled={isBusy}
          onClick={() => answer.mutate(false)}
        >
          Don&apos;t allow
        </Button>
        {chosenAccess.length === 0 ? (
          <p className="pt-1 text-center text-sm text-muted-foreground">
            Pick at least one space to allow it.
          </p>
        ) : null}
      </div>
    </SinglePageFrame>
  );
}

function UnknownApplication({
  application: { name, address, isOnThisComputer },
}: {
  application: ApplicationIdentity;
}) {
  return (
    <div className="flex gap-3 rounded-lg border border-border-strong p-4">
      <Icon of={TriangleAlert} className="mt-0.5" />
      <p className="text-[0.9375rem] leading-relaxed">
        {isOnThisComputer
          ? `This is a program on your computer that calls itself “${name}”. We can't check that. Continue only if you started this yourself.`
          : `We don't know this app. It calls itself “${name}” and gets the answer at ${address}. Continue only if you trust it.`}
      </p>
    </div>
  );
}

/** Two accounts with one assistant stay apart. */
function ExistingConnectionChoice({
  application: { name },
  connections,
  value,
  onValueChange,
}: {
  application: ApplicationIdentity;
  connections: Connection[];
  value: string;
  onValueChange: (value: string) => void;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor="existing-connection">
        You have connected {name} before. Is this the same
        account?
      </Label>
      <Select
        id="existing-connection"
        value={value}
        onValueChange={onValueChange}
        options={[
          ...connections.map((connection) => ({
            value: connection.id,
            label: `Yes, “${connection.label}” from ${formatDate(connection.createdAt, "UTC")}`,
          })),
          {
            value: NEW_CONNECTION,
            label: "No, it is another account",
          },
        ]}
      />
    </div>
  );
}
