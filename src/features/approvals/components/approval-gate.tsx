"use client";

import { useIsMounted } from "@/components/hooks/use-is-mounted";

import { ApprovalPage } from "./approval-page";

/**
 * The signature covers the query exactly as it is in the
 * address, so it is read in the browser, untouched.
 */
export function ApprovalGate() {
  const isMounted = useIsMounted();
  return isMounted ? (
    <ApprovalPage
      signedRequest={location.search.slice(1)}
    />
  ) : null;
}
