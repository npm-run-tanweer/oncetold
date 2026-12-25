"use client";

import { Check, Ellipsis } from "lucide";
import Link from "next/link";

import { ChangingIcon } from "@/components/icons/changing-icon";
import {
  type AssistantKey,
  assistants,
} from "@/configuration/assistants";
import { websitePages } from "@/configuration/website-pages";
import { useSpaces } from "@/features/spaces/hooks/use-spaces";

import { findConnection } from "../helpers/find-connection";
import { describeAccess } from "../helpers/space-access";
import { useConnections } from "../hooks/use-connections";
import { StatusBand } from "./status-band";

/** Shows by itself when the assistant has connected. */
export function ConnectionStatus({
  assistantKey,
}: {
  assistantKey: AssistantKey;
}) {
  const { data: spaces = [] } = useSpaces();
  const { data: connections = [] } = useConnections({
    checkUntil: (current) =>
      findConnection(current, assistantKey) !== undefined,
  });
  const connection = findConnection(
    connections,
    assistantKey,
  );
  const { name } = assistants[assistantKey];
  return (
    <StatusBand
      assistantKey={assistantKey}
      icon={
        <ChangingIcon
          icon={connection ? Check : Ellipsis}
          size={36}
        />
      }
      title={
        connection
          ? `${name} is connected.`
          : `Waiting for ${name}`
      }
    >
      {connection ? (
        <>
          {describeAccess(connection.spaces, spaces)}{" "}
          <Link
            href={websitePages.connections}
            className="underline underline-offset-4"
          >
            Change this
          </Link>
        </>
      ) : (
        "Follow the steps below. This page notices when you are done."
      )}
    </StatusBand>
  );
}
