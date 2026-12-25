import type { ApplicationErrorCode } from "./application-error";

/** The shape of every failed answer of the API. */
export interface ErrorAnswer {
  error: {
    code: ApplicationErrorCode | "unexpected";
    message: string;
    details: Record<string, unknown>;
  };
}
