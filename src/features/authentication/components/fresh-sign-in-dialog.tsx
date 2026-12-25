"use client";

import { useState } from "react";

import { Button } from "@/components/user-interface/button";
import {
  Dialog,
  DialogContent,
} from "@/components/user-interface/dialog";
import { websitePages } from "@/configuration/website-pages";
import type { SignInMethods } from "@/modules/authentication/types/sign-in-methods.types";

import {
  endSignIn,
  readSignInToken,
} from "../helpers/replace-sign-in";
import { useEmailCode } from "../hooks/use-email-code";
import { CodeForm } from "./code-form";
import { GoogleButton } from "./google-button";

/**
 * Asks the person to sign in once more before something
 * that a stranger at their computer must not do.
 */
export function FreshSignInDialog({
  email,
  methods,
  isOpen,
  onOpenChange,
  onConfirmed,
}: {
  email: string;
  methods: SignInMethods;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onConfirmed: () => void;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        title="Is it you?"
        description="Your last sign-in was a while ago. For this step, please sign in once more."
      >
        {methods.hasEmailCode ? (
          <ConfirmWithCode
            email={email}
            isCodeInTerminal={methods.isCodeInTerminal}
            onConfirmed={onConfirmed}
          />
        ) : (
          <GoogleButton
            returnPath={websitePages.settings}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function ConfirmWithCode({
  email,
  isCodeInTerminal,
  onConfirmed,
}: {
  email: string;
  isCodeInTerminal: boolean;
  onConfirmed: () => void;
}) {
  const [oldToken, setOldToken] = useState<string | null>(
    null,
  );
  const emailCode = useEmailCode(() => {
    if (oldToken) void endSignIn(oldToken);
    onConfirmed();
  });
  if (emailCode.isCodeSent) {
    return (
      <CodeForm
        email={email}
        isCodeInTerminal={isCodeInTerminal}
        isPending={emailCode.isPending}
        problem={emailCode.problem}
        submitLabel="Confirm"
        onSubmit={(code) =>
          void emailCode.signIn(email, code)
        }
        onSendAgain={() => void emailCode.sendCode(email)}
      />
    );
  }

  const start = async () => {
    setOldToken(await readSignInToken());
    await emailCode.sendCode(email);
  };
  return (
    <div className="grid gap-3">
      <Button
        size="large"
        disabled={emailCode.isPending}
        onClick={() => void start()}
      >
        {emailCode.isPending
          ? "Sending…"
          : "Send me a code"}
      </Button>
      <p
        role={emailCode.problem ? "alert" : undefined}
        className="text-center text-sm text-muted-foreground"
      >
        {emailCode.problem ?? `It goes to ${email}.`}
      </p>
    </div>
  );
}
