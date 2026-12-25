"use client";

import {
  useMotionValueEvent,
  useScroll,
} from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { ProductName } from "@/components/layout/product-name";
import { PrimaryButton } from "@/components/user-interface/primary-button";
import { publicPages } from "@/configuration/public-pages";

import {
  BAR_PAGES,
  callsToAction,
  frameTexts,
} from "../content/frame-texts";
import { SiteMenu } from "./site-menu";

/** In pixels. Less is only a nudge of the wheel. */
const OPENS_AFTER = 48;

const linkStyle =
  "inline-flex h-9 items-center rounded-full px-3 text-[0.9375rem] whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:-outline-offset-2 aria-[current=page]:text-foreground";

/**
 * A small floating bar. At the top of a page it only shows
 * our name and the menu, because the page itself says what
 * to do next. Scrolling makes room for the links. Pointing
 * at it or moving there by keyboard does the same.
 */
export function SiteHeader() {
  const { scrollY } = useScroll();
  const [isOpen, setIsOpen] = useState(true);
  const pathname = usePathname();
  useMotionValueEvent(scrollY, "change", (top) =>
    setIsOpen(top > OPENS_AFTER),
  );
  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-40 flex justify-center px-3">
      <div
        data-open={isOpen || undefined}
        className="site-bar pointer-events-auto flex h-12 max-w-full items-center rounded-full border bg-background pr-1.5 pl-4"
      >
        <ProductName
          address={publicPages.landing.address}
        />
        <div className="site-bar-links">
          <div className="flex min-w-0 items-center overflow-hidden">
            <nav
              aria-label={frameTexts.mainNavigation}
              className="hidden pl-7 lg:block"
            >
              <ul className="flex items-center">
                {BAR_PAGES.map((key) => (
                  <li key={key}>
                    <Link
                      href={publicPages[key].address}
                      aria-current={
                        pathname ===
                        publicPages[key].address
                          ? "page"
                          : undefined
                      }
                      className={linkStyle}
                    >
                      {publicPages[key].name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <Link
              href={callsToAction.signIn.address}
              className={`${linkStyle} ml-7 max-lg:hidden`}
            >
              {callsToAction.signIn.label}
            </Link>
            <PrimaryButton
              address={callsToAction.createAccount.address}
              size="small"
              className="ml-4 rounded-full lg:ml-1.5"
            >
              {callsToAction.createAccount.shortLabel}
            </PrimaryButton>
          </div>
        </div>
        <SiteMenu />
      </div>
    </header>
  );
}
