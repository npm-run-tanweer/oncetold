import Link from "next/link";

import { DottedLogo } from "@/components/assistants/dotted-logo";
import { combineClassNames } from "@/components/helpers/combine-class-names";
import { sectionWidthStyle } from "@/components/page/section-styles";
import { assistants } from "@/configuration/assistants";
import { websitePages } from "@/configuration/website-pages";

import { assistantsPageTexts } from "../content/public-guides";
import { ASSISTANT_KEYS } from "./assistant-rows";

/** All assistants as large dotted logos, one press away. */
export function AssistantsOpening() {
  return (
    <section
      className={combineClassNames(
        sectionWidthStyle,
        "pt-28 sm:pt-32",
      )}
    >
      <div className="grid justify-items-center gap-6 text-center">
        <h1 className="max-w-[12ch] text-[clamp(2.75rem,min(6.6vw,13vh),6.5rem)] leading-[0.98] tracking-[-0.055em]">
          {assistantsPageTexts.title}
        </h1>
        <p className="max-w-[40rem] text-lg leading-relaxed text-muted-foreground">
          {assistantsPageTexts.text}
        </p>
      </div>
      <ul className="mt-8 grid grid-cols-2 gap-x-3 gap-y-6 sm:mt-12 lg:grid-cols-3 lg:gap-y-10">
        {ASSISTANT_KEYS.map((key) => (
          <li key={key}>
            <Link
              href={websitePages.publicGuide(key)}
              className="group grid justify-items-center rounded-xl pb-6 transition-colors duration-200 hover:bg-panel"
            >
              <DottedLogo
                assistantKey={key}
                colour={assistants[key].colour}
                className="w-full max-w-[25rem]"
              />
              <span className="text-xl tracking-[-0.03em] sm:text-2xl">
                {assistants[key].name}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
