"use client";

import { useState } from "react";

import { PageBody } from "@/components/page/page-body";
import { PageHeader } from "@/components/page/page-header";
import { FreshSignInDialog } from "@/features/authentication/components/fresh-sign-in-dialog";
import type { SignInMethods } from "@/modules/authentication/types/sign-in-methods.types";

import { useAccount } from "./account-provider";
import { DeleteAccountSection } from "./delete-account-section";
import { DownloadSection } from "./download-section";
import { SignInSection } from "./sign-in-section";
import { ThemeSection } from "./theme-section";
import { TimeZoneSection } from "./time-zone-section";

export function SettingsPage({
  signInMethods,
}: {
  signInMethods: SignInMethods;
}) {
  const { email } = useAccount();
  // What to do once the person has signed in again.
  const [waitingAction, setWaitingAction] = useState<
    (() => void) | null
  >(null);
  const waitForSignIn = (action: () => void) =>
    setWaitingAction(() => action);
  return (
    <PageBody>
      <PageHeader
        title="Settings"
        text={`Signed in as ${email}`}
      />
      <div className="border-b">
        <TimeZoneSection />
        <ThemeSection />
        <SignInSection />
        <DownloadSection onSignInNeeded={waitForSignIn} />
        <DeleteAccountSection
          onSignInNeeded={waitForSignIn}
        />
      </div>
      <FreshSignInDialog
        email={email}
        methods={signInMethods}
        isOpen={waitingAction !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) setWaitingAction(null);
        }}
        onConfirmed={() => {
          setWaitingAction(null);
          waitingAction?.();
        }}
      />
    </PageBody>
  );
}
