import { Laptop } from "runeicons-react";
import Link from "next/link";

import { Icon } from "@/components/icons/icon";
import {
  type AssistantKey,
  assistants,
} from "@/configuration/assistants";
import { websitePages } from "@/configuration/website-pages";

import { StatusBand } from "./status-band";

/**
 * The chat assistants call us from their companies' own
 * servers. Those can't open an address on this computer.
 */
export function UnreachableNotice({
  assistantKey,
}: {
  assistantKey: AssistantKey;
}) {
  const { name } = assistants[assistantKey];
  return (
    <StatusBand
      assistantKey={assistantKey}
      icon={<Icon of={Laptop} size={36} />}
      title={`${name} can't reach this copy.`}
    >
      It runs on your own computer, and {name} only opens
      public addresses. The steps below work once it runs on
      a server.{" "}
      <CodingToolLink assistantKey="claude-code" /> and{" "}
      <CodingToolLink assistantKey="codex" /> can connect
      right now.
    </StatusBand>
  );
}

function CodingToolLink({
  assistantKey,
}: {
  assistantKey: AssistantKey;
}) {
  return (
    <Link
      href={websitePages.connectionGuide(assistantKey)}
      className="underline underline-offset-4"
    >
      {assistants[assistantKey].name}
    </Link>
  );
}
