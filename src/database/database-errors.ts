import { MongoServerError } from "mongodb";

const DUPLICATE_KEY_CODE = 11_000;

/**
 * MongoDB throws error code 11000 when a unique index
 * refuses a duplicate value.
 */
export function isRepeatedValueError(
  error: unknown,
): boolean {
  return (
    error instanceof MongoServerError &&
    error.code === DUPLICATE_KEY_CODE
  );
}
