import Link from "next/link";
import type { ReactNode } from "react";

import { AssistantLogo } from "@/components/assistants/assistant-logo";
import { combineClassNames } from "@/components/helpers/combine-class-names";
import {
  type AssistantKey,
  assistants,
} from "@/configuration/assistants";
import { publicPages } from "@/configuration/public-pages";

import { CARD_TEXTS } from "../content/documentation-texts";

/** Text that lights up when the card is pointed at. */
const LIT =
  "transition-colors duration-200 group-hover:text-accent group-focus-visible:text-accent";

const PICTURES: Record<keyof typeof CARD_TEXTS, ReactNode> =
  {
    assistants: (
      <span className="grid grid-cols-3 gap-2">
        {(Object.keys(assistants) as AssistantKey[]).map(
          (key, index) => (
            <Tile key={key} order={index}>
              <AssistantLogo
                assistantKey={key}
                className="size-5"
              />
            </Tile>
          ),
        )}
      </span>
    ),
    commandLine: (
      <span className="grid gap-1 font-mono text-xs leading-relaxed">
        <span>
          <span className="text-muted-foreground">$ </span>
          <span className={LIT}>oncetold</span> find launch
          <span className="ml-1 inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] bg-muted-foreground transition-colors duration-200 group-hover:bg-accent" />
        </span>
        <span className="text-muted-foreground transition-colors duration-200 group-hover:text-foreground">
          - f_9yj8kx4u Launch is on 12 April 2027. (ChatGPT)
        </span>
      </span>
    ),
    connectorReference: (
      <span className="flex flex-wrap gap-1.5 font-mono text-xs">
        {[
          "get_context",
          "search_facts",
          "save_facts",
          "close_facts",
          "create_project",
        ].map((name, index) => (
          <Tile
            key={name}
            order={index}
            className="px-2.5 py-1.5"
          >
            {name}
          </Tile>
        ))}
      </span>
    ),
    apiReference: (
      <span className="grid gap-1.5 font-mono text-xs">
        <span>
          <span className={LIT}>GET</span>{" "}
          /v1/projects/p_8k2m7qda/summary
        </span>
        <span className="flex items-center gap-2 text-muted-foreground">
          <span className="size-2 bg-border-strong transition-colors duration-200 group-hover:bg-code-text" />
          200 text/plain
        </span>
      </span>
    ),
  };

/** The other pages, each with a small moving picture. */
export function PageCards() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {(
        Object.keys(
          CARD_TEXTS,
        ) as (keyof typeof CARD_TEXTS)[]
      ).map((key) => (
        <li key={key}>
          <Link
            href={publicPages[key].address}
            className="group flex h-full flex-col justify-between gap-8 rounded-lg border bg-panel p-5 transition-colors duration-200 hover:border-accent-border hover:bg-accent-panel"
          >
            <span
              aria-hidden
              className="flex min-h-24 flex-col justify-center"
            >
              {PICTURES[key]}
            </span>
            <span className="grid gap-1">
              <span className="text-lg tracking-[-0.02em]">
                {publicPages[key].title}
              </span>
              <span className="leading-relaxed text-muted-foreground">
                {CARD_TEXTS[key]}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The tiles of a card light up one after the other. */
function Tile({
  order,
  className,
  children,
}: {
  order: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      style={{ transitionDelay: `${order * 45}ms` }}
      className={combineClassNames(
        "flex items-center justify-center rounded-md border bg-background py-3 text-muted-foreground transition-colors duration-200 group-hover:border-accent-border group-hover:text-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}
