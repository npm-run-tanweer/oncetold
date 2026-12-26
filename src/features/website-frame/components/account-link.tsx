"use client";

import Link from "next/link";

import { useIsSignedIn } from "@/browser/signed-in";
import { PrimaryButton } from "@/components/user-interface/primary-button";

import { callsToAction } from "../content/frame-texts";

/** Primary account CTA that points to the dashboard once signed in. */
export function AccountPrimaryButton({
  size,
  isShort = false,
  className,
  onClick,
}: {
  size?: "small" | "default" | "large";
  isShort?: boolean;
  className?: string;
  onClick?: () => void;
}) {
  const isSignedIn = useIsSignedIn();
  const action = isSignedIn
    ? callsToAction.openDashboard
    : callsToAction.createAccount;
  const label = isShort ? action.shortLabel : action.label;
  return (
    <PrimaryButton
      address={action.address}
      size={size}
      className={className}
      onClick={onClick}
    >
      {label}
    </PrimaryButton>
  );
}

/** Link version of the account CTA for custom-styled sections. */
export function AccountActionLink({
  className,
}: {
  className: string;
}) {
  const isSignedIn = useIsSignedIn();
  const action = isSignedIn
    ? callsToAction.openDashboard
    : callsToAction.createAccount;
  return (
    <Link href={action.address} className={className}>
      {action.label}
    </Link>
  );
}
