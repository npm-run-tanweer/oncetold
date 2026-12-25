"use client";

import {
  type SubmitEvent,
  useEffect,
  useState,
} from "react";

import { Button } from "@/components/user-interface/button";
import { Field } from "@/components/user-interface/field";
import { Input } from "@/components/user-interface/input";
import { websitePages } from "@/configuration/website-pages";
import type { SignInMethods } from "@/modules/authentication/types/sign-in-methods.types";

import { useEmailCode } from "../hooks/use-email-code";
import { CodeForm } from "./code-form";
import { GoogleButton } from "./google-button";

/** Signs in, or creates the account on the first visit. */
export function SignInForm({
  methods,
  isForAssistant,
  problem,
}: {
  methods: SignInMethods;
  /** An assistant sent the person here to be connected. */
  isForAssistant: boolean;
  /** Why the last try ended, for example at Google. */
  problem: string | null;
}) {
  useEffect(removeErrorFromAddress, []);
  const [email, setEmail] = useState("");
  const emailCode = useEmailCode(() => {
    // For an assistant, the sign-in library goes on to the
    // approval page by itself.
    if (!isForAssistant) {
      location.assign(websitePages.home);
    }
  });

  if (emailCode.isCodeSent) {
    return (
      <div className="grid gap-6">
        <p className="leading-relaxed">
          Signing in as{" "}
          <span className="text-foreground">{email}</span>.{" "}
          <button
            type="button"
            onClick={emailCode.startAgain}
            className="cursor-pointer rounded-sm underline decoration-border-strong underline-offset-4 hover:decoration-foreground"
          >
            Use another address
          </button>
        </p>
        <CodeForm
          email={email}
          isCodeInTerminal={methods.isCodeInTerminal}
          isPending={emailCode.isPending}
          problem={emailCode.problem}
          submitLabel="Sign in"
          onSubmit={(code) =>
            void emailCode.signIn(email, code)
          }
          onSendAgain={() => void emailCode.sendCode(email)}
        />
      </div>
    );
  }

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    void emailCode.sendCode(email);
  };
  return (
    <div className="grid gap-5">
      {problem ? (
        <p role="alert" className="text-destructive">
          {problem}
        </p>
      ) : null}
      {methods.hasGoogle ? (
        <GoogleButton returnPath={websitePages.home} />
      ) : null}
      {methods.hasGoogle && methods.hasEmailCode ? (
        <p className="text-center text-sm text-muted-foreground">
          or
        </p>
      ) : null}
      {methods.hasEmailCode ? (
        <form onSubmit={submit} className="grid gap-4">
          <Field label="Email" error={emailCode.problem}>
            {(control) => (
              <Input
                {...control}
                required
                type="email"
                autoComplete="email"
                className="h-14 text-lg"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
              />
            )}
          </Field>
          <Button
            type="submit"
            size="large"
            disabled={emailCode.isPending}
          >
            {emailCode.isPending
              ? "Sending…"
              : "Send me a code"}
          </Button>
        </form>
      ) : null}
    </div>
  );
}

/** The next try starts from the address as it was before. */
function removeErrorFromAddress(): void {
  const address = new URL(location.href);
  if (!address.searchParams.has("error")) return;
  address.searchParams.delete("error");
  address.searchParams.delete("error_description");
  history.replaceState(null, "", address);
}
