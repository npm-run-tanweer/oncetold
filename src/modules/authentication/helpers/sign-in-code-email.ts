import { durations } from "@/configuration/durations";
import { product } from "@/configuration/product";
import type { EmailMessage } from "../types/authentication.types";

export function writeSignInCodeEmail(
  recipient: string,
  code: string,
): EmailMessage {
  const minutes =
    durations.signInCode / durations.oneMinute;

  return {
    recipient,
    subject: `${code} is your ${product.name} sign-in code`,
    text: [
      `Your sign-in code is ${code}`,
      `It works for ${minutes} minutes. If you didn't ask for it, you can ignore this email.`,
    ].join("\n\n"),
  };
}
