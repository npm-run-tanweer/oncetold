import { writeLog } from "@/server/logging/write-log";

import type {
  EmailMessage,
  EmailSender,
} from "../types/authentication.types";

/**
 * The library hides that an email couldn't be sent, and
 * writes the whole error to its log, with the address. This
 * remembers which requests it happened to instead.
 */
export class UnsentEmails {
  private readonly requests = new WeakSet<Request>();

  constructor(private readonly emailSender: EmailSender) {}

  async send(
    message: EmailMessage,
    request: Request | undefined,
  ): Promise<void> {
    try {
      await this.emailSender.send(message);
    } catch (error) {
      if (request) this.requests.add(request);
      writeLog("error", "email_not_sent", {
        errorName:
          error instanceof Error ? error.name : "unknown",
        errorCode: readErrorCode(error),
      });
    }
  }

  wasLeftUnsent(request: Request | undefined): boolean {
    return (
      request !== undefined && this.requests.has(request)
    );
  }
}

function readErrorCode(error: unknown): unknown {
  return error instanceof Error && "code" in error
    ? error.code
    : undefined;
}
