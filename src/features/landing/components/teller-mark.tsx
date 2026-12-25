import { AssistantLogo } from "@/components/assistants/assistant-logo";
import { FlatShape } from "@/components/shapes/flat-shape";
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

/** An assistant's logo, or the prompt of a terminal. */
export function TellerMark({ teller }: { teller: Teller }) {
  return teller === "terminal" ? (
    <FlatShape shape="prompt" className="size-5 shrink-0" />
  ) : (
    <AssistantLogo
      assistantKey={teller}
      className="size-5 shrink-0"
    />
  );
}
