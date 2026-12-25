import type { Context } from "hono";
import type { z } from "zod";

import { ApplicationError } from "@/common/application-error";

/** Checks a JSON body before anything else sees it. */
export async function readBody<Schema extends z.ZodType>(
  context: Context,
  schema: Schema,
): Promise<z.output<Schema>> {
  let body: unknown;
  try {
    body = await context.req.json();
  } catch {
    // Not JSON. The check below says what is missing.
  }
  return checkInput(body, schema);
}

export function readQuery<Schema extends z.ZodType>(
  context: Context,
  schema: Schema,
): z.output<Schema> {
  return checkInput(context.req.query(), schema);
}

function checkInput<Schema extends z.ZodType>(
  input: unknown,
  schema: Schema,
): z.output<Schema> {
  const result = schema.safeParse(input);
  if (result.success) return result.data;

  const [issue] = result.error.issues;
  throw new ApplicationError(
    "invalid_request",
    issue
      ? `Please check "${issue.path.join(".")}": ${issue.message}`
      : "Please check the request.",
  );
}
