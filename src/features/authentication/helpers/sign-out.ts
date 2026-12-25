import { toast } from "sonner";

import { websitePages } from "@/configuration/website-pages";

import { authenticationClient } from "../requests/authentication-client";

/** Ends this browser's sign-in and leaves the dashboard. */
export async function signOut(): Promise<void> {
  const { error } = await authenticationClient.signOut();
  if (error) {
    toast.error(
      "You are still signed in. Please try again.",
    );
    return;
  }
  // A full page load also drops everything in memory.
  location.assign(websitePages.landing);
}
