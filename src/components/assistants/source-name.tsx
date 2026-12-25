import type { CSSProperties } from "react";

import { WEBSITE_LABEL } from "@/common/source-labels";
import { combineClassNames } from "@/components/helpers/combine-class-names";

import { AssistantLogo } from "./assistant-logo";
import {
  findAssistant,
  findSourceColour,
} from "./find-assistant";

/**
 * Who a fact came from, on a light tint of the assistant's
 * colour. The person's own changes have no colour.
 */
export function SourceName({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  const isWebsite = label === WEBSITE_LABEL;
  const assistantKey = findAssistant(label);
  return (
    <span
      className={combineClassNames(
        "rounded-[0.3em] box-decoration-clone px-[0.4em] py-[0.12em] text-foreground",
        isWebsite ? "bg-panel-strong" : "tinted",
        className,
      )}
      style={
        isWebsite
          ? undefined
          : ({
              "--own-colour": findSourceColour(label),
            } as CSSProperties)
      }
    >
      {assistantKey ? (
        <AssistantLogo
          assistantKey={assistantKey}
          className="mr-[0.35em] inline-block size-[0.95em] align-[-0.12em] text-(--own-colour)"
        />
      ) : null}
      {label}
    </span>
  );
}
