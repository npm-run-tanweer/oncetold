import Link from "next/link";

import { PageIcon } from "@/components/icons/page-icon";
import {
  type PublicPageKey,
  publicPages,
} from "@/configuration/public-pages";

import { DOCUMENTATION_GROUPS } from "../content/documentation-texts";

/** Left sidebar navigation for docs, compact and crisp. */
export function DocumentationNavigation({
  pageKey,
}: {
  pageKey: PublicPageKey;
}) {
  return (
    <div className="flex gap-x-1 gap-y-5 overflow-x-auto max-lg:-mx-5 max-lg:px-5 max-lg:pb-2 lg:grid">
      {DOCUMENTATION_GROUPS.map(({ title, pages }) => (
        <div
          key={title}
          className="contents lg:grid lg:gap-1.5"
        >
          <p className="px-2.5 font-mono text-[0.6875rem] tracking-[0.04em] text-muted-foreground uppercase max-lg:hidden">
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
                  className="group flex items-center gap-2 rounded-md px-2.5 py-1.5 text-[0.8125rem] whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:bg-panel hover:text-foreground aria-[current=page]:bg-accent-panel aria-[current=page]:text-accent"
                >
                  <PageIcon
                    pageKey={key}
                    className="size-3.5 shrink-0 opacity-75 group-aria-[current=page]:text-accent group-aria-[current=page]:opacity-100"
                  />
                  <span>{publicPages[key].name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
