import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { SinglePageFrame } from "@/components/layout/single-page-frame";
import { websitePages } from "@/configuration/website-pages";
import { SignInForm } from "@/features/authentication/components/sign-in-form";
import { explainSignInError } from "@/features/authentication/helpers/explain-sign-in-error";
import { getApplication } from "@/server/get-application";

export const metadata: Metadata = { title: "Sign in" };

export default async function Page({
  searchParams,
}: PageProps<"/sign-in">) {
  // An assistant's request names the app that is asking.
  const {
    client_id: requestingApplicationId,
    error,
    intent,
  } = await searchParams;
  const isForAssistant =
    requestingApplicationId !== undefined;
  const isStartingAccount = intent === "start";
  const application = getApplication();
  const person = await application.readSignedInPerson(
    await headers(),
  );
  if (person && !isForAssistant) {
    redirect(websitePages.home);
  }
  let title = "Sign in";
  let text =
    "Welcome back. Enter your email or continue with Google.";
  if (isForAssistant) {
    title = "First, sign in";
    text = "Then you choose what your assistant may open.";
  } else if (isStartingAccount) {
    title = "Create your account";
    text =
      "Start with your email or Google — no password needed.";
  }
  return (
    <SinglePageFrame title={title} text={text}>
      <SignInForm
        methods={application.signInMethods}
        isForAssistant={isForAssistant}
        problem={
          typeof error === "string"
            ? explainSignInError({ code: error })
            : null
        }
      />
    </SinglePageFrame>
  );
}
