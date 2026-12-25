import { combineClassNames } from "@/components/helpers/combine-class-names";
import { Disclosure } from "@/components/user-interface/disclosure";
import { NextPage } from "@/features/website-frame/components/next-page";

import { documentationTexts } from "../content/documentation-texts";
import type {
  DocumentationPage,
  DocumentationSection,
} from "../types/documentation.types";
import { Block } from "./block";
import { DocumentationNavigation } from "./documentation-navigation";
import { RichText } from "./rich-text";
import { SectionList } from "./section-list";

const columnStyle =
  "lg:sticky lg:top-28 lg:max-h-[calc(100svh-8rem)] lg:self-start lg:overflow-y-auto";

/** The pages on the left, the text, its parts on the right. */
export function DocumentationView({
  page: { pageKey, title, text, sections },
}: {
  page: DocumentationPage;
}) {
  // The list runs in the browser and needs only the names.
  const sectionNames = sections.map(
    ({ id, title: name }) => ({ id, title: name }),
  );
  return (
    <>
      <div className="mx-auto grid max-w-[88rem] grid-cols-[minmax(0,1fr)] gap-x-14 px-5 pt-24 sm:px-8 lg:grid-cols-[12.5rem_minmax(0,1fr)] lg:px-12 lg:pt-32 xl:grid-cols-[12.5rem_minmax(0,1fr)_12.5rem]">
        <nav
          aria-label={documentationTexts.navigation}
          className={columnStyle}
        >
          <DocumentationNavigation pageKey={pageKey} />
        </nav>
        <article className="mx-auto grid w-full max-w-[50rem] min-w-0 grid-cols-[minmax(0,1fr)] gap-16 max-lg:pt-8 sm:gap-20">
          <header className="grid gap-4">
            <h1 className="text-[clamp(2.5rem,4.6vw,4rem)] leading-none tracking-[-0.05em]">
              {title}
            </h1>
            <p className="max-w-[38rem] text-lg leading-relaxed text-muted-foreground">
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
          <p className="pb-3 font-mono text-xs text-muted-foreground">
            {documentationTexts.onThisPage}
          </p>
          <SectionList sections={sectionNames} />
        </nav>
      </div>
      <NextPage pageKey={pageKey} />
    </>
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
            className="block rounded-sm py-1.5 text-muted-foreground transition-colors duration-150 hover:text-foreground"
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
      className="grid scroll-mt-28 grid-cols-[minmax(0,1fr)] gap-5"
    >
      <h2
        id={`${id}-title`}
        className="group mb-1 text-[1.75rem] leading-tight tracking-[-0.035em]"
      >
        {title}
        <a
          href={`#${id}`}
          aria-label={documentationTexts.linkTo(title)}
          className="ml-3 rounded-sm text-accent opacity-0 transition-opacity duration-150 group-hover:opacity-100 focus-visible:opacity-100"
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
