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
  const { client_id: requestingApplicationId, error } =
    await searchParams;
  const isForAssistant =
    requestingApplicationId !== undefined;
  const application = getApplication();
  const person = await application.readSignedInPerson(
    await headers(),
  );
  if (person && !isForAssistant) {
    redirect(websitePages.home);
  }
  return (
    <SinglePageFrame
      title={isForAssistant ? "First, sign in" : "Sign in"}
      text={
        isForAssistant
          ? "Then you choose what your assistant may open."
          : "New here? The same steps create your account."
      }
    >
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
