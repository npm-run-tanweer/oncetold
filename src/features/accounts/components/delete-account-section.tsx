"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";

import { hasErrorCode } from "@/browser/request-error";
import { Button } from "@/components/user-interface/button";
import { ConfirmationDialog } from "@/components/user-interface/confirmation-dialog";
import { websitePages } from "@/configuration/website-pages";

import { accountsRequests } from "../requests/accounts.requests";
import { SettingsSection } from "./settings-section";

export function DeleteAccountSection({
  onSignInNeeded,
}: {
  onSignInNeeded: (action: () => void) => void;
}) {
  const [isConfirming, setIsConfirming] = useState(false);
  const remove = useMutation({
    mutationFn: accountsRequests.remove,
    meta: {
      isErrorShownInPlace: true,
      isEndOfSignIn: true,
    },
    onSuccess: () => location.assign(websitePages.landing),
    onError: (error) => {
      if (!hasErrorCode(error, "fresh_sign_in_needed")) {
        return;
      }
      setIsConfirming(false);
      // The person decides again after signing in.
      onSignInNeeded(() => {
        remove.reset();
        setIsConfirming(true);
      });
    },
  });
  return (
    <SettingsSection
      title="Delete your account"
      text="Removes your spaces, projects, facts, connections and activity at once. Download your data first if you want to keep it."
    >
      <Button
        variant="outline"
        className="text-destructive"
        onClick={() => {
          remove.reset();
          setIsConfirming(true);
        }}
      >
        Delete account
      </Button>
      <ConfirmationDialog
        isOpen={isConfirming}
        onOpenChange={setIsConfirming}
        title="Delete your account for good?"
        description="Everything you have stored is removed now, and backups lose it within 30 days. Your assistants can't open anything any more. This can't be undone."
        confirmLabel={
          remove.isPending
            ? "Deleting…"
            : "Delete everything"
        }
        isDestructive
        isPending={remove.isPending || remove.isSuccess}
        error={remove.error?.message}
        onConfirm={() => remove.mutate()}
      />
    </SettingsSection>
  );
}
