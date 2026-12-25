import Link from "next/link";

import { AssistantParticles } from "@/components/assistants/assistant-particles";
import { combineClassNames } from "@/components/helpers/combine-class-names";
import { sectionWidthStyle } from "@/components/page/section-styles";
import {
  type MenuPageKey,
  publicPages,
} from "@/configuration/public-pages";

import { frameTexts } from "../content/frame-texts";
import { findNextPage } from "../helpers/find-next-page";

/** Next page link accented by live assistant particles. */
export function NextPage({
  pageKey,
}: {
  pageKey: MenuPageKey;
}) {
  const nextKey = findNextPage(pageKey);
  return (
    <Link
      href={publicPages[nextKey].address}
      className="group mt-20 block border-t transition-colors duration-200 hover:bg-panel sm:mt-28"
    >
      <span
        className={combineClassNames(
          sectionWidthStyle,
          "flex items-center justify-between gap-6 py-8 sm:py-10",
        )}
      >
        <span className="grid gap-1.5">
          <span className="font-mono text-[0.6875rem] tracking-[0.04em] text-muted-foreground uppercase">
            {frameTexts.nextPage}
          </span>
          <span className="font-serif text-[clamp(2rem,4vw,3.25rem)] leading-none tracking-[-0.02em] transition-colors duration-150 group-hover:text-accent">
            {publicPages[nextKey].name}
          </span>
        </span>
        <AssistantParticles className="h-24 w-24 sm:h-28 sm:w-28" />
      </span>
    </Link>
  );
}
