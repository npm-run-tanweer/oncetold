import { ArrowRight } from "runeicons-react";
import Link from "next/link";
import type { CSSProperties } from "react";

import { AssistantTile } from "@/components/assistants/assistant-tile";
import { Icon } from "@/components/icons/icon";
import {
  type AssistantKey,
  assistants,
} from "@/configuration/assistants";
import { websitePages } from "@/configuration/website-pages";

import { createGuide } from "../content/guides";

export const ASSISTANT_KEYS = Object.keys(
  assistants,
) as AssistantKey[];

/** One row for each assistant, which leads to its guide. */
export function AssistantRows({
  hasDetails = false,
}: {
  /** Whole sentences about who can use it. */
  hasDetails?: boolean;
}) {
  return (
    <ul className="border-b">
      {ASSISTANT_KEYS.map((key) => {
        // The address isn't part of these two texts.
        const { availability, requirement } = createGuide(
          key,
          "",
        );
        return (
          <li key={key} className="border-t">
            <Link
              href={websitePages.publicGuide(key)}
              className="coloured-row group -mx-3 grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-1 rounded-md px-3 py-4 sm:-mx-5 sm:gap-x-6 sm:px-5 sm:py-5 md:grid-cols-[auto_1fr_1.2fr_auto]"
              style={
                {
                  "--own-colour": assistants[key].colour,
                } as CSSProperties
              }
            >
              <AssistantTile
                assistantKey={key}
                className="size-11 sm:size-14"
              />
              <span className="text-2xl tracking-[-0.04em] sm:text-4xl">
                {assistants[key].name}
              </span>
              <span className="leading-snug max-md:col-start-2 max-md:row-start-2 sm:text-lg sm:leading-snug">
                {hasDetails ? requirement : availability}
              </span>
              <Icon
                of={ArrowRight}
                className="transition-transform duration-200 ease-out group-hover:translate-x-1 max-md:[grid-column:3] max-md:row-span-2 max-md:row-start-1"
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
