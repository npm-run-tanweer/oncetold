import {
  APIError,
  createAuthMiddleware,
  getIP,
} from "better-auth/api";
import { z } from "zod";

import { limits } from "@/configuration/limits";
import type { UsageLimitsService } from "@/modules/usage-limits/services/usage-limits.service";

import {
  SEND_CODE_PATH,
  USE_CODE_PATH,
} from "../domain/authentication.constants";
import type { UnsentEmails } from "./unsent-emails";

type HookContext = Parameters<
  Parameters<typeof createAuthMiddleware>[0]
>[0];

const emailSchema = z
  .string()
  .max(limits.emailCharacters)
  .toLowerCase()
  .pipe(z.email());

/**
 * Every new code gives new tries to guess it, so codes and
 * tries are limited for each email address. Most of the
 * limit belongs to one visitor. A stranger who asks for
 * somebody's codes doesn't lock that person out.
 */
export function createCodeLimitHooks(
  usageLimitsService: UsageLimitsService,
  unsentEmails: UnsentEmails,
) {
  function requireCodesLeft(
    email: string,
    visitorKey: string,
  ): void {
    const hasCodesLeft =
      usageLimitsService.isWithinLimit(
        "codesForVisitor",
        visitorKey,
      ) &&
      usageLimitsService.isWithinLimit(
        "codesForEmail",
        email,
      );
    if (!hasCodesLeft) {
      throw new APIError("TOO_MANY_REQUESTS", {
        code: "TOO_MANY_CODES",
        message:
          "This address has been sent several codes already.",
      });
    }
  }

  function requireTriesLeft(visitorKey: string): void {
    if (
      !usageLimitsService.isWithinLimit(
        "codeTries",
        visitorKey,
      )
    ) {
      throw new APIError("TOO_MANY_REQUESTS", {
        code: "TOO_MANY_WRONG_CODES",
        message: "There were too many wrong codes.",
      });
    }
  }

  return {
    before: createAuthMiddleware(async (context) => {
      const isSending = context.path === SEND_CODE_PATH;
      if (!isSending && context.path !== USE_CODE_PATH) {
        return;
      }
      const email = readEmail(context);
      const visitorKey = createVisitorKey(context, email);
      if (isSending) {
        requireSignInCode(context);
        requireCodesLeft(email, visitorKey);
      } else {
        requireTriesLeft(visitorKey);
      }
    }),
    after: createAuthMiddleware(async (context) => {
      if (unsentEmails.wasLeftUnsent(context.request)) {
        throw new APIError("SERVICE_UNAVAILABLE", {
          code: "EMAIL_NOT_SENT",
          message: "The email couldn't be sent.",
        });
      }
      const email =
        context.context.newSession?.user.email.toLowerCase();
      if (!email) return;
      const visitorKey = createVisitorKey(context, email);
      usageLimitsService.reset("codesForEmail", email);
      usageLimitsService.reset(
        "codesForVisitor",
        visitorKey,
      );
      usageLimitsService.reset("codeTries", visitorKey);
    }),
  };
}

function readEmail(context: HookContext): string {
  const { data: email } = emailSchema.safeParse(
    context.body?.email,
  );
  if (email) return email;
  throw new APIError("BAD_REQUEST", {
    code: "INVALID_EMAIL",
    message: "This isn't an email address.",
  });
}

/** The library has codes for other things that we don't. */
function requireSignInCode(context: HookContext): void {
  if (context.body?.type === "sign-in") return;
  throw new APIError("BAD_REQUEST", {
    code: "INVALID_REQUEST",
    message: "Codes are only for signing in.",
  });
}

function createVisitorKey(
  context: HookContext,
  email: string,
): string {
  const visitorAddress =
    context.request &&
    getIP(context.request, context.context.options);
  return `${email} ${visitorAddress ?? "unknown"}`;
}
