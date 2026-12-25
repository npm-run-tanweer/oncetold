import type { CSSProperties } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";
import {
  type AssistantKey,
  assistants,
} from "@/configuration/assistants";

import { AssistantLogo } from "./assistant-logo";

/** An assistant's logo on a square tint of its colour. */
export function AssistantTile({
  assistantKey,
  className = "size-10",
}: {
  assistantKey: AssistantKey;
  /** Has to set a size. */
  className?: string;
}) {
  return (
    <span
      className={combineClassNames(
        "tinted inline-flex shrink-0 items-center justify-center rounded-md text-(--own-colour)",
        className,
      )}
      style={
        {
          "--own-colour": assistants[assistantKey].colour,
        } as CSSProperties
      }
    >
      <AssistantLogo
        assistantKey={assistantKey}
        className="size-1/2"
      />
    </span>
  );
}
