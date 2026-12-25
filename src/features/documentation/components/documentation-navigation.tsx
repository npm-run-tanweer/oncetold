import Link from "next/link";

import { FlatShape } from "@/components/shapes/flat-shape";
import { pageShapes } from "@/components/shapes/flat-shapes";
import {
  type PublicPageKey,
  publicPages,
} from "@/configuration/public-pages";

import { DOCUMENTATION_GROUPS } from "../content/documentation-texts";

/** The pages of the documentation, in small groups. */
export function DocumentationNavigation({
  pageKey,
}: {
  pageKey: PublicPageKey;
}) {
  return (
    <div className="flex gap-x-1 gap-y-7 overflow-x-auto max-lg:-mx-5 max-lg:px-5 max-lg:pb-1 lg:grid">
      {DOCUMENTATION_GROUPS.map(({ title, pages }) => (
        <div
          key={title}
          className="contents lg:grid lg:gap-2"
        >
          <p className="px-3 font-mono text-xs text-muted-foreground max-lg:hidden">
            {title}
          </p>
          <ul className="flex gap-1 lg:grid lg:gap-0.5">
            {pages.map((key) => (
              <li key={key}>
                <Link
                  href={publicPages[key].address}
                  aria-current={
                    key === pageKey ? "page" : undefined
                  }
                  className="group flex items-center gap-2.5 rounded-md px-3 py-1.5 whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:text-foreground aria-[current=page]:bg-accent-panel aria-[current=page]:text-foreground"
                >
                  <FlatShape
                    shape={pageShapes[key]}
                    className="size-4 group-aria-[current=page]:text-accent"
                  />
                  {publicPages[key].name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
