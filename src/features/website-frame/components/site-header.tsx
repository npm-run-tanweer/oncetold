"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ProductName } from "@/components/layout/product-name";
import { PrimaryButton } from "@/components/user-interface/primary-button";
import { publicPages } from "@/configuration/public-pages";

import {
  BAR_PAGES,
  callsToAction,
  frameTexts,
} from "../content/frame-texts";
import { SiteMenu } from "./site-menu";

const linkStyle =
  "inline-flex h-8 items-center rounded-full px-3 text-[0.8125rem] whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:-outline-offset-2 aria-[current=page]:text-foreground";

/** Always-expanded floating pill navigation bar. */
export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="pointer-events-none fixed inset-x-0 top-3.5 z-40 flex justify-center px-3">
      <div className="pointer-events-auto flex h-11 max-w-full items-center gap-1 rounded-full border bg-background/90 pr-1.5 pl-4 backdrop-blur-md">
        <ProductName
          address={publicPages.landing.address}
        />

        <nav
          aria-label={frameTexts.mainNavigation}
          className="hidden pl-4 md:block"
        >
          <ul className="flex items-center">
            {BAR_PAGES.map((key) => {
              const isActive =
                pathname === publicPages[key].address;
              return (
                <li key={key}>
                  <Link
                    href={publicPages[key].address}
                    aria-current={
                      isActive ? "page" : undefined
                    }
                    className={linkStyle}
                  >
                    {publicPages[key].name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-1 pl-2 md:pl-4">
          <Link
            href={callsToAction.signIn.address}
            className={`${linkStyle} max-sm:hidden`}
          >
            {callsToAction.signIn.label}
          </Link>
          <PrimaryButton
            address={callsToAction.createAccount.address}
            size="small"
            className="rounded-full"
          >
            {callsToAction.createAccount.shortLabel}
          </PrimaryButton>
          <SiteMenu />
        </div>
      </div>
    </header>
  );
}
