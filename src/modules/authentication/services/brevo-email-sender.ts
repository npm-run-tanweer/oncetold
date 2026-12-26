import { product } from "@/configuration/product";

import type {
  EmailMessage,
  EmailSender,
} from "../types/authentication.types";

const BREVO_ENDPOINT =
  "https://api.brevo.com/v3/smtp/email";

/** Sends transactional sign-in codes via Brevo's HTTP API. */
export class BrevoEmailSender implements EmailSender {
  constructor(
    private readonly apiKey: string,
    private readonly fromAddress: string,
  ) {}

  async send(message: EmailMessage): Promise<void> {
    const response = await fetch(BREVO_ENDPOINT, {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": this.apiKey,
      },
      body: JSON.stringify({
        sender: {
          name: product.name,
          email: this.fromAddress,
        },
        to: [{ email: message.recipient }],
        subject: message.subject,
        textContent: message.text,
        ...(message.html && {
          htmlContent: message.html,
        }),
      }),
    });
    if (!response.ok) {
      throw new Error(
        `Brevo rejected the email with status ${response.status}.`,
      );
    }
  }
}
