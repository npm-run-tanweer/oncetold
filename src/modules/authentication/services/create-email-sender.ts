import type { Environment } from "@/configuration/environment";

import type { EmailSender } from "../types/authentication.types";
import { BrevoEmailSender } from "./brevo-email-sender";
import { LocalEmailSender } from "./local-email-sender";
import { ServerEmailSender } from "./server-email-sender";

export function createEmailSender({
  email,
  isOnThisComputer,
}: Environment): EmailSender {
  if (email?.provider === "brevo") {
    return new BrevoEmailSender(
      email.apiKey,
      email.fromAddress,
    );
  }
  if (email?.provider === "smtp") {
    return new ServerEmailSender(
      email.serverUrl,
      email.fromAddress,
    );
  }
  if (isOnThisComputer) return new LocalEmailSender();

  // People sign in with Google only. A code must not end
  // up in the log of a public service.
  return {
    send: () =>
      Promise.reject(
        new Error("No email server is set up."),
      ),
  };
}
