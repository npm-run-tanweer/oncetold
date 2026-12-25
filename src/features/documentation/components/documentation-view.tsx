import Link from "next/link";

import { combineClassNames } from "@/components/helpers/combine-class-names";
import { Disclosure } from "@/components/user-interface/disclosure";
import {
  type MenuPageKey,
  publicPages,
} from "@/configuration/public-pages";
import { NextPage } from "@/features/website-frame/components/next-page";

import { documentationTexts } from "../content/documentation-texts";
import type {
  DocumentationPage,
  DocumentationSection,
} from "../types/documentation.types";
import { Block } from "./block";
import { CopyPageButton } from "./copy-page-button";
import { DocumentationNavigation } from "./documentation-navigation";
import { RichText } from "./rich-text";
import { SectionList } from "./section-list";

const TOP_TABS: { key: MenuPageKey; label: string }[] = [
  { key: "documentation", label: "Guides" },
  { key: "connectorReference", label: "MCP" },
  { key: "apiReference", label: "API Reference" },
  { key: "commandLine", label: "CLI" },
];

const columnStyle =
  "lg:sticky lg:top-24 lg:max-h-[calc(100svh-7rem)] lg:self-start lg:overflow-y-auto";

/** Clean 3-column docs layout with top tabs and Rail TOC. */
export function DocumentationView({
  page: { pageKey, title, text, sections },
}: {
  page: DocumentationPage;
}) {
  const sectionNames = sections.map(
    ({ id, title: name }) => ({ id, title: name }),
  );
  return (
    <div className="relative">
      <div
        aria-hidden
        className="runtime-atmosphere pointer-events-none absolute inset-x-0 top-0 h-[28rem]"
      />
      <div
        aria-hidden
        className="runtime-grid pointer-events-none absolute inset-x-0 top-0 h-[24rem]"
      />

      <div className="relative border-b pt-20">
        <nav
          aria-label="Documentation sections"
          className="mx-auto flex max-w-[78rem] gap-1 overflow-x-auto px-5 sm:px-8 lg:px-10"
        >
          {TOP_TABS.map(({ key, label }) => {
            const isActive = key === pageKey;
            return (
              <Link
                key={key}
                href={publicPages[key].address}
                aria-current={isActive ? "page" : undefined}
                className={combineClassNames(
                  "relative shrink-0 px-3 py-2.5 text-[0.8125rem] whitespace-nowrap transition-colors duration-150",
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {label}
                {isActive ? (
                  <span
                    aria-hidden
                    className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-accent"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="relative mx-auto grid max-w-[78rem] grid-cols-[minmax(0,1fr)] gap-x-10 px-5 pt-8 sm:px-8 lg:grid-cols-[12.5rem_minmax(0,1fr)] lg:px-10 lg:pt-10 xl:grid-cols-[12.5rem_minmax(0,1fr)_13rem]">
        <nav
          aria-label={documentationTexts.navigation}
          className={columnStyle}
        >
          <DocumentationNavigation pageKey={pageKey} />
        </nav>

        <article
          data-documentation-article
          className="mx-auto grid w-full max-w-[44rem] min-w-0 grid-cols-[minmax(0,1fr)] gap-12 max-lg:pt-6 sm:gap-14"
        >
          <header className="grid gap-3 border-b pb-6">
            <p className="font-mono text-[0.6875rem] tracking-[0.04em] text-accent">
              {publicPages[pageKey].name}
            </p>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <h1 className="font-serif text-[clamp(2rem,3vw,2.65rem)] leading-[1.08] tracking-[-0.02em]">
                {title}
              </h1>
              <CopyPageButton title={title} />
            </div>
            <p className="max-w-[38rem] text-[0.9375rem] leading-relaxed text-muted-foreground">
              <RichText text={text} />
            </p>
            <Disclosure
              label={documentationTexts.onThisPage}
              className="mt-2 xl:hidden"
            >
              <SectionLinks sections={sectionNames} />
            </Disclosure>
          </header>

          {sections.map((section) => (
            <Section key={section.id} section={section} />
          ))}
        </article>

        <nav
          aria-label={documentationTexts.onThisPage}
          className={combineClassNames(
            columnStyle,
            "max-xl:hidden",
          )}
        >
          <p className="flex items-center gap-1.5 pb-3 font-mono text-[0.6875rem] tracking-[0.04em] text-muted-foreground uppercase">
            <svg
              aria-hidden
              viewBox="0 0 16 16"
              fill="none"
              className="size-3.5"
            >
              <path
                d="M2.5 4H13.5M2.5 8H10.5M2.5 12H8.5"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
              />
            </svg>
            {documentationTexts.onThisPage}
          </p>
          <SectionList sections={sectionNames} />
        </nav>
      </div>

      <NextPage pageKey={pageKey} />
    </div>
  );
}

function SectionLinks({
  sections,
}: {
  sections: Pick<DocumentationSection, "id" | "title">[];
}) {
  return (
    <ul className="pt-1">
      {sections.map(({ id, title }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            className="block rounded-sm py-1 text-[0.8125rem] text-muted-foreground transition-colors duration-150 hover:text-foreground"
          >
            {title}
          </a>
        </li>
      ))}
    </ul>
  );
}

function Section({
  section: { id, title, blocks },
}: {
  section: DocumentationSection;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="grid scroll-mt-24 grid-cols-[minmax(0,1fr)] gap-4"
    >
      <h2
        id={`${id}-title`}
        className="group text-[1.25rem] leading-snug tracking-[-0.025em]"
      >
        {title}
        <a
          href={`#${id}`}
          aria-label={documentationTexts.linkTo(title)}
          className="ml-2 rounded-sm text-accent opacity-0 transition-opacity duration-150 group-hover:opacity-100 focus-visible:opacity-100"
        >
          #
        </a>
      </h2>
      {blocks.map((block, index) => (
        <Block key={index} block={block} />
      ))}
    </section>
  );
}
