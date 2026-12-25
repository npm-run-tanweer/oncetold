import { DatabaseError } from "pg";

const REPEATED_VALUE = "23505";

/** True when a unique index refused a row. */
export function isRepeatedValueError(
  error: unknown,
): error is DatabaseError {
  return (
    error instanceof DatabaseError &&
    error.code === REPEATED_VALUE
  );
}
