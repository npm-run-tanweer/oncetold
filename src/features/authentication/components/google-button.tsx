"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/user-interface/button";

import { explainSignInError } from "../helpers/explain-sign-in-error";
import { authenticationClient } from "../requests/authentication-client";

export function GoogleButton({
  returnPath,
}: {
  /** The page to open afterwards. */
  returnPath: string;
}) {
  const [isPending, setIsPending] = useState(false);
  const signIn = async () => {
    setIsPending(true);
    const { error } =
      await authenticationClient.signIn.social({
        provider: "google",
        callbackURL: returnPath,
        // An assistant's request stays in the address.
        errorCallbackURL: `${location.pathname}${location.search}`,
      });
    if (!error) {
      return;
    }

    setIsPending(false);
    toast.error(explainSignInError(error));
  };
  return (
    <Button
      variant="outline"
      size="large"
      disabled={isPending}
      onClick={() => void signIn()}
    >
      Continue with Google
    </Button>
  );
}
