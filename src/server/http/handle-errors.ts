import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import type { ContentfulStatusCode } from "hono/utils/http-status";

import {
  ApplicationError,
  type ApplicationErrorCode,
} from "@/common/application-error";
import type { ErrorAnswer } from "@/common/error-answer";
import { writeLog } from "@/server/logging/write-log";

const STATUS_CODES: Record<
  ApplicationErrorCode,
  ContentfulStatusCode
> = {
  not_found: 404,
  conflict: 409,
  invalid_request: 400,
  not_signed_in: 401,
  fresh_sign_in_needed: 403,
  not_allowed: 403,
  too_many_requests: 429,
};

export function handleError(
  error: Error,
  context: Context,
): Response {
  if (error instanceof ApplicationError) {
    const { code, message, details } = error;
    return context.json<ErrorAnswer>(
      { error: { code, message, details } },
      STATUS_CODES[code],
    );
  }
  if (error instanceof HTTPException) {
    return error.getResponse();
  }
  // The message could hold a fact, so only the kind and
  // the place in the code are written down.
  writeLog("error", "request_failed", {
    path: context.req.path,
    errorName: error.name,
    errorCode: "code" in error ? error.code : undefined,
    stack: listStackLines(error),
  });
  return context.json<ErrorAnswer>(
    {
      error: {
        code: "unexpected",
        message:
          "Something went wrong on our side. Please try again.",
        details: {},
      },
    },
    500,
  );
}

function listStackLines(error: Error): string[] {
  return (error.stack ?? "")
    .split("\n")
    .filter((line) => line.trimStart().startsWith("at "))
    .map((line) => line.trim())
    .slice(0, 6);
}
