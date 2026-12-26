"use client";

import { type SubmitEvent, useState } from "react";

import { Button } from "@/components/user-interface/button";
import { Field } from "@/components/user-interface/field";
import { OtpInput } from "@/components/user-interface/otp-input";
import { SIGN_IN_CODE_LENGTH } from "@/configuration/durations";

/** Takes the code from the email. */
export function CodeForm({
  email,
  isCodeInTerminal,
  isPending,
  problem,
  submitLabel,
  onSubmit,
  onSendAgain,
}: {
  email: string;
  isCodeInTerminal: boolean;
  isPending: boolean;
  problem: string | null;
  submitLabel: string;
  onSubmit: (code: string) => void;
  onSendAgain: () => void;
}) {
  const [code, setCode] = useState("");
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    if (code.length < SIGN_IN_CODE_LENGTH) return;
    onSubmit(code);
  };
  return (
    <form onSubmit={submit} className="grid gap-4">
      <Field
        label="Code"
        hint={
          isCodeInTerminal
            ? "This copy has no email server, so the code is in the terminal where it runs."
            : `Sent to ${email}. It works for 10 minutes.`
        }
        error={problem}
      >
        {(control) => (
          <div className="pt-1">
            <OtpInput
              length={SIGN_IN_CODE_LENGTH}
              size="lg"
              type="numbers"
              autoFocus
              disabled={isPending}
              value={code}
              onChange={setCode}
              status={problem ? "error" : "idle"}
              firstInputId={control.id}
              ariaDescribedBy={control["aria-describedby"]}
              ariaInvalid={control["aria-invalid"]}
            />
          </div>
        )}
      </Field>
      <Button
        type="submit"
        size="large"
        disabled={
          isPending || code.length < SIGN_IN_CODE_LENGTH
        }
      >
        {isPending ? "One moment…" : submitLabel}
      </Button>
      <Button
        variant="ghost"
        disabled={isPending}
        onClick={() => {
          setCode("");
          onSendAgain();
        }}
      >
        Send a new code
      </Button>
    </form>
  );
}
