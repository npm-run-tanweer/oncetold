"use client";

import { ArrowRight } from "runeicons-react";
import Link from "next/link";

import { useServiceDetails } from "@/browser/service-details";
import { AssistantLogo } from "@/components/assistants/assistant-logo";
import { Icon } from "@/components/icons/icon";
import {
  type AssistantKey,
  assistants,
} from "@/configuration/assistants";
import { websitePages } from "@/configuration/website-pages";

import { createGuide } from "../content/guides";
import { findConnection } from "../helpers/find-connection";
import { useConnections } from "../hooks/use-connections";

const ASSISTANT_KEYS = Object.keys(
  assistants,
) as AssistantKey[];

/** A layer for each assistant, leading to its guide. */
export function AssistantLinks() {
  const { connectorUrl } = useServiceDetails();
  const { data: connections = [] } = useConnections();
  return (
    <ul className="grid gap-1.5">
      {ASSISTANT_KEYS.map((key) => (
        <li key={key}>
          <Link
            href={websitePages.connectionGuide(key)}
            className="group flex min-h-[4.75rem] flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg border bg-panel px-5 py-4 transition-[transform,background-color,border-color] duration-150 ease-out hover:border-border-strong hover:bg-panel-strong active:scale-[0.99] sm:px-6"
          >
            <span className="flex items-center gap-3.5 text-xl leading-none tracking-[-0.03em]">
              <span
                style={{ color: assistants[key].colour }}
              >
                <AssistantLogo assistantKey={key} />
              </span>
              {assistants[key].name}
            </span>
            <span className="flex items-center gap-3 text-[0.9375rem] text-muted-foreground">
              {findConnection(connections, key)
                ? "Connected"
                : createGuide(key, connectorUrl)
                    .availability}
              <Icon
                of={ArrowRight}
                className="transition-transform duration-200 ease-out group-hover:translate-x-1"
              />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
