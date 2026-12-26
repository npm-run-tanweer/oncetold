import Link from "next/link";
import type { ReactNode } from "react";

import { AssistantLogo } from "@/components/assistants/assistant-logo";
import { ProductName } from "@/components/layout/product-name";
import { ThemeSwitch } from "@/components/theme/theme-switch";
import {
  type AssistantKey,
  assistants,
} from "@/configuration/assistants";
import { product } from "@/configuration/product";
import {
  type PublicPageKey,
  publicPages,
} from "@/configuration/public-pages";
import { websitePages } from "@/configuration/website-pages";

import {
  callsToAction,
  frameTexts,
} from "../content/frame-texts";
import { FooterWordmark } from "./footer-wordmark";

const PRODUCT_PAGES = [
  "howItWorks",
  "assistants",
  "trust",
  "status",
] as const satisfies readonly PublicPageKey[];

const DEVELOPER_PAGES = [
  "documentation",
  "apiReference",
  "commandLine",
  "connectorReference",
] as const satisfies readonly PublicPageKey[];

const ASSISTANT_KEYS = Object.keys(
  assistants,
) as AssistantKey[];

/** Scalable developer footer with wordmark and controls. */
export function SiteFooter({
  isSignedIn = false,
}: {
  isSignedIn?: boolean;
}) {
  const accountLink = isSignedIn
    ? callsToAction.openDashboard
    : callsToAction.signIn;
  return (
    <footer className="overflow-hidden border-t bg-panel/40">
      <div className="mx-auto max-w-[74rem] px-5 pt-14 sm:px-8 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">
          <div className="flex flex-col items-start gap-5">
            <ProductName
              address={publicPages.landing.address}
            />
            <p className="max-w-[24rem] text-[0.8125rem] leading-relaxed text-muted-foreground">
              {product.description}
            </p>
            <Link
              href={publicPages.status.address}
              className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 font-mono text-[0.6875rem] text-muted-foreground transition-colors duration-150 hover:border-accent-border hover:text-foreground"
            >
              <span
                aria-hidden
                className="size-1.5 rounded-full bg-[#28c840]"
              />
              Service status
            </Link>
          </div>

          <nav
            aria-label={frameTexts.footerNavigation}
            className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3"
          >
            <FooterColumn
              title={frameTexts.footerColumns.product}
            >
              {PRODUCT_PAGES.map((key) => (
                <FooterLink
                  key={key}
                  address={publicPages[key].address}
                >
                  {publicPages[key].name}
                </FooterLink>
              ))}
              <FooterLink address={accountLink.address}>
                {isSignedIn
                  ? callsToAction.openDashboard.shortLabel
                  : callsToAction.signIn.label}
              </FooterLink>
            </FooterColumn>
            <FooterColumn
              title={frameTexts.footerColumns.developers}
            >
              {DEVELOPER_PAGES.map((key) => (
                <FooterLink
                  key={key}
                  address={publicPages[key].address}
                >
                  {publicPages[key].name}
                </FooterLink>
              ))}
            </FooterColumn>
            <FooterColumn
              title={frameTexts.footerColumns.guides}
            >
              {ASSISTANT_KEYS.map((key) => (
                <FooterLink
                  key={key}
                  address={websitePages.publicGuide(key)}
                >
                  <AssistantLogo
                    assistantKey={key}
                    className="size-3.5"
                  />
                  {assistants[key].name}
                </FooterLink>
              ))}
            </FooterColumn>
          </nav>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t pt-6">
          <p className="max-w-[38rem] text-xs leading-relaxed text-muted-foreground">
            {frameTexts.independence}
          </p>
          <ThemeSwitch />
        </div>
      </div>

      <FooterWordmark text={product.name} />
    </footer>
  );
}

function FooterColumn({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="grid content-start gap-2.5">
      <h2 className="font-mono text-[0.6875rem] tracking-[0.04em] text-muted-foreground uppercase">
        {title}
      </h2>
      <ul className="grid gap-1.5">{children}</ul>
    </div>
  );
}

function FooterLink({
  address,
  children,
}: {
  address: string;
  children: ReactNode;
}) {
  return (
    <li>
      <Link
        href={address}
        className="inline-flex items-center gap-2 rounded-sm py-0.5 text-[0.8125rem] text-muted-foreground transition-colors duration-150 hover:text-foreground"
      >
        {children}
      </Link>
    </li>
  );
}
