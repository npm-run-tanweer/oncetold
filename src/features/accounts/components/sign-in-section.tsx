"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/user-interface/button";
import { explainSignInError } from "@/features/authentication/helpers/explain-sign-in-error";
import { signOut } from "@/features/authentication/helpers/sign-out";
import { authenticationClient } from "@/features/authentication/requests/authentication-client";

import { SettingsSection } from "./settings-section";

export function SignInSection() {
  const signOutElsewhere = useMutation({
    mutationFn: async () => {
      const { error } =
        await authenticationClient.revokeOtherSessions();
      if (error) throw new Error(explainSignInError(error));
    },
    onSuccess: () =>
      toast("Only this browser is still signed in."),
  });
  return (
    <SettingsSection
      title="Signing in"
      text="A sign-in lasts 30 days. If you used a computer that isn't yours, end it from here. Your assistants stay connected."
    >
      <Button
        variant="outline"
        disabled={signOutElsewhere.isPending}
        onClick={() => signOutElsewhere.mutate()}
      >
        Sign out everywhere else
      </Button>
      <Button
        variant="outline"
        onClick={() => void signOut()}
      >
        Sign out
      </Button>
    </SettingsSection>
  );
}
