import type { Metadata } from "next";
import { connection } from "next/server";

import { SettingsPage } from "@/features/accounts/components/settings-page";
import { getApplication } from "@/server/get-application";

export const metadata: Metadata = { title: "Settings" };

export default async function Page() {
  // The settings are read per request, not while building.
  await connection();
  return (
    <SettingsPage
      signInMethods={getApplication().signInMethods}
    />
  );
}
