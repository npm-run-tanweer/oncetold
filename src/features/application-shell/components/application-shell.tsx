import type { ReactNode } from "react";

import type { ServiceDetails } from "@/configuration/environment";
import type { Account } from "@/modules/accounts/types/accounts.types";

import { ApplicationProviders } from "./application-providers";
import { PhoneHeader } from "./phone-header";
import { SideMenu } from "./side-menu";

const CONTENT_ID = "content";

/** The frame around every page of the dashboard. */
export function ApplicationShell({
  account,
  serviceDetails,
  children,
}: {
  account: Account;
  serviceDetails: ServiceDetails;
  children: ReactNode;
}) {
  return (
    <ApplicationProviders
      account={account}
      serviceDetails={serviceDetails}
    >
      <a
        href={`#${CONTENT_ID}`}
        className="sr-only z-50 rounded-md bg-foreground px-4 py-2 text-background focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to the content
      </a>
      <div className="min-h-dvh lg:grid lg:grid-cols-[17.5rem_minmax(0,1fr)] lg:bg-panel">
        <aside className="sticky top-0 hidden h-dvh lg:block">
          <SideMenu />
        </aside>
        <PhoneHeader />
        <main
          id={CONTENT_ID}
          tabIndex={-1}
          className="bg-background outline-none lg:my-2 lg:mr-2 lg:min-h-[calc(100dvh-1rem)] lg:rounded-lg"
        >
          {children}
        </main>
      </div>
    </ApplicationProviders>
  );
}
