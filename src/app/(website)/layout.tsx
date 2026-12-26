import type { Metadata } from "next";
import { headers } from "next/headers";
import { connection } from "next/server";
import type { ReactNode } from "react";

import { ServiceDetailsProvider } from "@/browser/service-details";
import { SignedInProvider } from "@/browser/signed-in";
import { SiteFooter } from "@/features/website-frame/components/site-footer";
import { SiteHeader } from "@/features/website-frame/components/site-header";
import { SiteMotion } from "@/features/website-frame/components/site-motion";
import { frameTexts } from "@/features/website-frame/content/frame-texts";
import { getApplication } from "@/server/get-application";

/** Shared links need whole addresses, also of pictures. */
export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const { applicationUrl } = getApplication();
  return { metadataBase: new URL(applicationUrl) };
}

/** The pages that anyone can open. */
export default async function WebsiteLayout({
  children,
}: {
  children: ReactNode;
}) {
  // The settings are read per request, not while building.
  await connection();
  const application = getApplication();
  let isSignedIn = false;
  try {
    isSignedIn =
      (await application.readSignedInPerson(
        await headers(),
      )) !== null;
  } catch {
    isSignedIn = false;
  }
  return (
    <ServiceDetailsProvider
      details={application.serviceDetails}
    >
      <SignedInProvider isSignedIn={isSignedIn}>
        <SiteMotion>
          <a
            href="#content"
            className="fixed top-3 left-3 z-50 -translate-y-20 rounded-md bg-foreground px-5 py-3 text-background focus:translate-y-0"
          >
            {frameTexts.skipToContent}
          </a>
          <SiteHeader />
          <div className="site-content">
            <main id="content">{children}</main>
            <SiteFooter isSignedIn={isSignedIn} />
          </div>
        </SiteMotion>
      </SignedInProvider>
    </ServiceDetailsProvider>
  );
}
