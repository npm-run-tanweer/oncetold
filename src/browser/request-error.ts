import type { ErrorAnswer } from "@/common/error-answer";

type RequestErrorCode =
  ErrorAnswer["error"]["code"] | "unreachable";

/** A failed request, with a message that is fit to show. */
export class RequestError extends Error {
  constructor(
    readonly code: RequestErrorCode,
    message: string,
    readonly details: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = "RequestError";
  }
}

export function hasErrorCode(
  error: unknown,
  code: RequestErrorCode,
): boolean {
  return (
    error instanceof RequestError && error.code === code
  );
}
