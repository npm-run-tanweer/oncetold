import Link from "next/link";

import { combineClassNames } from "@/components/helpers/combine-class-names";
import { sectionWidthStyle } from "@/components/page/section-styles";
import { pageShapes } from "@/components/shapes/flat-shapes";
import { ScrolledShape } from "@/components/shapes/scrolled-shape";
import {
  type MenuPageKey,
  publicPages,
} from "@/configuration/public-pages";

import { frameTexts } from "../content/frame-texts";
import { findNextPage } from "../helpers/find-next-page";

/** Leads on to the page that comes next in the menu. */
export function NextPage({
  pageKey,
}: {
  pageKey: MenuPageKey;
}) {
  const nextKey = findNextPage(pageKey);
  return (
    <Link
      href={publicPages[nextKey].address}
      className="coloured-row mt-28 block border-t sm:mt-36"
    >
      <span
        className={combineClassNames(
          sectionWidthStyle,
          "flex items-center justify-between gap-6 py-10 sm:py-14",
        )}
      >
        <span className="grid gap-2">
          <span className="font-mono text-sm text-muted-foreground">
            {frameTexts.nextPage}
          </span>
          <span className="text-[clamp(2.25rem,5.4vw,5rem)] leading-none tracking-[-0.05em]">
            {publicPages[nextKey].name}
          </span>
        </span>
        <ScrolledShape
          from={pageShapes[pageKey]}
          to={pageShapes[nextKey]}
          start="top bottom"
          end="bottom bottom"
          className="size-16 shrink-0 text-accent sm:size-24 lg:size-32"
        />
      </span>
    </Link>
  );
}
