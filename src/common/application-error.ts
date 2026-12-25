/** Kinds of problems that a person can be told about. */
export type ApplicationErrorCode =
  | "not_found"
  | "conflict"
  | "invalid_request"
  | "not_signed_in"
  | "fresh_sign_in_needed"
  | "not_allowed"
  | "too_many_requests";

/**
 * A problem with a request, with a message that is fit to
 * show to the person who made it.
 */
export class ApplicationError extends Error {
  constructor(
    readonly code: ApplicationErrorCode,
    message: string,
    readonly details: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = "ApplicationError";
  }
}
