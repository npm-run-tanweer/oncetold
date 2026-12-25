"use client";

import Link from "next/link";
import { useId } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";
import { Checkbox } from "@/components/user-interface/checkbox";
import type { Fact } from "@/modules/facts/types/facts.types";

import { FactActions } from "./fact-actions";
import { FactOrigin } from "./fact-origin";

/** Where a fact belongs, and the page that shows it. */
export interface FactPlace {
  name: string;
  address: string;
}

/** One fact: what it says, who said it, what you can do. */
export function FactRow({
  fact,
  place,
  selection,
}: {
  fact: Fact;
  /** Shown in lists with facts of several projects. */
  place?: FactPlace | undefined;
  selection?: {
    isSelected: boolean;
    onSelectedChange: (isSelected: boolean) => void;
  };
}) {
  const textId = useId();
  return (
    <li
      className={combineClassNames(
        "flex items-start gap-3 border-t py-4 sm:gap-4",
        selection?.isSelected && "bg-panel",
      )}
    >
      {selection ? (
        <Checkbox
          checked={selection.isSelected}
          onCheckedChange={(checked) =>
            selection.onSelectedChange(checked === true)
          }
          aria-labelledby={textId}
          className="mt-1"
        />
      ) : null}
      <div className="grid min-w-0 flex-1 gap-2">
        <p
          id={textId}
          dir="auto"
          className={combineClassNames(
            "text-[1.0625rem] leading-relaxed wrap-anywhere",
            fact.endedAt && "text-muted-foreground",
          )}
        >
          {fact.text}
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <FactOrigin fact={fact} />
          {place ? (
            <Link
              href={place.address}
              className="text-sm wrap-anywhere underline decoration-border-strong underline-offset-4 hover:decoration-foreground"
            >
              {place.name}
            </Link>
          ) : null}
        </div>
      </div>
      <FactActions fact={fact} textId={textId} />
    </li>
  );
}
