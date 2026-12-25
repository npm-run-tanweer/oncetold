import Link from "next/link";
import type { ReactNode } from "react";

import { AssistantLogo } from "@/components/assistants/assistant-logo";
import { ProductName } from "@/components/layout/product-name";
import {
  type AssistantKey,
  assistants,
} from "@/configuration/assistants";
import {
  type PublicPageKey,
  publicPages,
} from "@/configuration/public-pages";
import { websitePages } from "@/configuration/website-pages";

import {
  callsToAction,
  frameTexts,
} from "../content/frame-texts";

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

/** Where everything is, at the end of every public page. */
export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto grid max-w-[96rem] gap-14 px-5 py-16 sm:px-8 lg:grid-cols-[1.4fr_2fr] lg:px-12">
        <div className="flex flex-col items-start justify-between gap-8">
          <ProductName
            address={publicPages.landing.address}
          />
          <p className="max-w-[26rem] text-sm leading-relaxed text-muted-foreground">
            {frameTexts.independence}
          </p>
        </div>
        <nav
          aria-label={frameTexts.footerNavigation}
          className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3"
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
            <FooterLink
              address={callsToAction.signIn.address}
            >
              {callsToAction.signIn.label}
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
                <AssistantLogo assistantKey={key} />
                {assistants[key].name}
              </FooterLink>
            ))}
          </FooterColumn>
        </nav>
      </div>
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
    <div className="grid content-start gap-3">
      <h2 className="text-sm text-muted-foreground">
        {title}
      </h2>
      <ul className="grid gap-2">{children}</ul>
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
        className="inline-flex items-center gap-2 rounded-sm py-0.5 underline-offset-4 hover:underline"
      >
        {children}
      </Link>
    </li>
  );
}
