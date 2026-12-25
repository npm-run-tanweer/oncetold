import type { ErrorAnswer } from "@/common/error-answer";
import { servicePaths } from "@/configuration/service-paths";

import { RequestError } from "./request-error";

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
}

/** Asks our own API and reads the answer as JSON. */
export async function sendRequest<Answer>(
  path: string,
  options?: RequestOptions,
): Promise<Answer> {
  const response = await fetchAnswer(path, options);
  return (await response.json()) as Answer;
}

/** For changes that are answered without content. */
export async function sendChange(
  path: string,
  options: RequestOptions,
): Promise<void> {
  await fetchAnswer(path, options);
}

/** Every failed request becomes a RequestError. */
export async function fetchAnswer(
  path: string,
  { method = "GET", body }: RequestOptions = {},
): Promise<Response> {
  const response = await reachServer(path, {
    method,
    ...(body !== undefined && {
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
  });
  if (!response.ok) throw await readError(response);
  return response;
}

async function reachServer(
  path: string,
  request: RequestInit,
): Promise<Response> {
  try {
    return await fetch(
      `${servicePaths.api}${path}`,
      request,
    );
  } catch {
    throw new RequestError(
      "unreachable",
      "We can't reach the server. Check your connection and try again.",
    );
  }
}

async function readError(
  response: Response,
): Promise<RequestError> {
  try {
    const { error } =
      (await response.json()) as ErrorAnswer;
    return new RequestError(
      error.code,
      error.message,
      error.details,
    );
  } catch {
    return new RequestError(
      "unexpected",
      "Something went wrong on our side. Please try again.",
    );
  }
}
