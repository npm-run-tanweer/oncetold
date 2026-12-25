import { useState } from "react";

import { explainSignInError } from "../helpers/explain-sign-in-error";
import { authenticationClient } from "../requests/authentication-client";

/** Signing in with a code sent by email, in two steps. */
export function useEmailCode(onSignedIn: () => void) {
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [problem, setProblem] = useState<string | null>(
    null,
  );

  const run = async (
    step: () => Promise<{
      error: { code?: string; status?: number } | null;
    }>,
    onSuccess: () => void,
  ) => {
    setIsPending(true);
    setProblem(null);
    const { error } = await step();
    setIsPending(false);
    if (error) setProblem(explainSignInError(error));
    else onSuccess();
  };

  return {
    isCodeSent,
    isPending,
    problem,
    sendCode: (email: string) =>
      run(
        () =>
          authenticationClient.emailOtp.sendVerificationOtp(
            { email, type: "sign-in" },
          ),
        () => setIsCodeSent(true),
      ),
    signIn: (email: string, code: string) =>
      run(
        () =>
          authenticationClient.signIn.emailOtp({
            email,
            otp: code,
          }),
        onSignedIn,
      ),
    startAgain: () => {
      setIsCodeSent(false);
      setProblem(null);
    },
  };
}
