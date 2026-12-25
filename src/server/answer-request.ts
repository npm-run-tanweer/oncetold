import { getApplication } from "./get-application";

/** Hands a request from Next.js to our own routes. */
export function answerRequest(
  request: Request,
): Promise<Response> {
  return getApplication().answer(request);
}
