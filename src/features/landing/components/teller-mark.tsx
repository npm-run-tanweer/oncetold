import { AssistantLogo } from "@/components/assistants/assistant-logo";
import { PageIcon } from "@/components/icons/page-icon";
import { assistants } from "@/configuration/assistants";

import {
  type Teller,
  TERMINAL_NAME,
} from "../content/fact-route";

export function findTellerName(teller: Teller): string {
  return teller === "terminal"
    ? TERMINAL_NAME
    : assistants[teller].name;
}

/** An assistant's logo, or a crisp terminal icon. */
export function TellerMark({ teller }: { teller: Teller }) {
  return teller === "terminal" ? (
    <PageIcon
      pageKey="commandLine"
      className="size-4.5 shrink-0"
    />
  ) : (
    <AssistantLogo
      assistantKey={teller}
      className="size-4.5 shrink-0"
    />
  );
}
