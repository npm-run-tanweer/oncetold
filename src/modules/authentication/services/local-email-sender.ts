import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import type {
  EmailMessage,
  EmailSender,
} from "../types/authentication.types";

const EMAIL_FOLDER = path.join(".local", "emails");

/**
 * For development on this computer: emails go to the
 * terminal and to a file for each address, not to a person.
 */
export class LocalEmailSender implements EmailSender {
  async send(message: EmailMessage): Promise<void> {
    const text = `${message.subject}\n\n${message.text}\n`;
    process.stdout.write(
      `\n--- Email to ${message.recipient} ---\n${text}---\n\n`,
    );
    await mkdir(EMAIL_FOLDER, { recursive: true });
    await writeFile(
      path.join(
        EMAIL_FOLDER,
        `${encodeURIComponent(message.recipient)}.txt`,
      ),
      text,
    );
    if (message.html) {
      await writeFile(
        path.join(
          EMAIL_FOLDER,
          `${encodeURIComponent(message.recipient)}.html`,
        ),
        message.html,
      );
    }
  }
}
