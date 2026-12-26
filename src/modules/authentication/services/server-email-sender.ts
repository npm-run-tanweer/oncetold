import {
  createTransport,
  type Transporter,
} from "nodemailer";

import type {
  EmailMessage,
  EmailSender,
} from "../types/authentication.types";

/** Sends real emails through the server in the settings. */
export class ServerEmailSender implements EmailSender {
  private readonly transporter: Transporter;

  constructor(
    serverUrl: string,
    private readonly fromAddress: string,
  ) {
    this.transporter = createTransport(serverUrl);
  }

  async send(message: EmailMessage): Promise<void> {
    await this.transporter.sendMail({
      from: this.fromAddress,
      to: message.recipient,
      subject: message.subject,
      text: message.text,
      ...(message.html && { html: message.html }),
    });
  }
}
