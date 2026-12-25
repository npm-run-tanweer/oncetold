"use client";

import { motion } from "motion/react";

import { combineClassNames } from "@/components/helpers/combine-class-names";

import { useCurrentSection } from "../hooks/use-current-section";
import type { DocumentationSection } from "../types/documentation.types";

/** The sections of a page, with a mark at the current one. */
export function SectionList({
  sections,
}: {
  sections: Pick<DocumentationSection, "id" | "title">[];
}) {
  const currentId =
    useCurrentSection(
      sections.map(({ id }) => id).join(" "),
    ) ?? sections[0]?.id;
  return (
    <ul className="border-l">
      {sections.map(({ id, title }) => (
        <li key={id} className="relative">
          {id === currentId ? (
            <motion.span
              aria-hidden
              layoutId="current-section"
              transition={{
                type: "spring",
                duration: 0.35,
                bounce: 0.1,
              }}
              className="absolute inset-y-1 -left-px w-px bg-accent"
            />
          ) : null}
          <a
            href={`#${id}`}
            aria-current={
              id === currentId ? "location" : undefined
            }
            className={combineClassNames(
              "block rounded-sm py-1 pl-4 text-sm leading-relaxed transition-colors duration-150 hover:text-foreground",
              id !== currentId && "text-muted-foreground",
            )}
          >
            {title}
          </a>
        </li>
      ))}
    </ul>
  );
}
