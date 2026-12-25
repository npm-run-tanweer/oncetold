import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { websitePages } from "@/configuration/website-pages";
import { ApplicationShell } from "@/features/application-shell/components/application-shell";
import { getApplication } from "@/server/get-application";

/** Only signed-in people get past this point. */
export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  // The settings are read per request, not while building.
  const requestHeaders = await headers();
  const { readSignedInPerson, serviceDetails } =
    getApplication();
  const person = await readSignedInPerson(requestHeaders);
  if (!person) redirect(websitePages.signIn);
  const { email, name, timeZone } = person;
  return (
    <ApplicationShell
      account={{ email, name, timeZone }}
      serviceDetails={serviceDetails}
    >
      {children}
    </ApplicationShell>
  );
}
