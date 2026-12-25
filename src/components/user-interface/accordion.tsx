"use client";

import { Plus, X } from "lucide";
import { Accordion as AccordionPrimitive } from "radix-ui";
import { type ReactNode, useState } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";
import { ChangingIcon } from "@/components/icons/changing-icon";

export interface AccordionEntry {
  id: string;
  title: ReactNode;
  content: ReactNode;
}

/** A list of titles that open one at a time. */
export function Accordion({
  entries,
  openEntryId = "",
  className,
}: {
  entries: AccordionEntry[];
  /** The entry that is open at first. */
  openEntryId?: string;
  className?: string;
}) {
  const [openId, setOpenId] = useState(openEntryId);
  return (
    <AccordionPrimitive.Root
      type="single"
      collapsible
      value={openId}
      onValueChange={setOpenId}
      data-slot="accordion"
      className={combineClassNames(
        "divide-y border-y",
        className,
      )}
    >
      {entries.map((entry) => (
        <AccordionPrimitive.Item
          key={entry.id}
          value={entry.id}
        >
          <AccordionPrimitive.Header>
            <AccordionPrimitive.Trigger className="flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-left text-lg">
              {entry.title}
              <ChangingIcon
                icon={openId === entry.id ? X : Plus}
                size={20}
              />
            </AccordionPrimitive.Trigger>
          </AccordionPrimitive.Header>
          <AccordionPrimitive.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
            <div className="max-w-prose pb-6 leading-relaxed text-muted-foreground">
              {entry.content}
            </div>
          </AccordionPrimitive.Content>
        </AccordionPrimitive.Item>
      ))}
    </AccordionPrimitive.Root>
  );
}
