import type { MiddlewareHandler } from "hono";

import { ApplicationError } from "@/common/application-error";
import type { SessionsService } from "@/modules/authentication/services/sessions.service";

import type { PersonEnvironment } from "./application-context";

/** Lets only signed-in people through. */
export function requirePerson(
  sessionsService: SessionsService,
): MiddlewareHandler<PersonEnvironment> {
  return async (context, next) => {
    const person = await sessionsService.readSignedInPerson(
      context.req.raw.headers,
    );
    if (!person) {
      throw new ApplicationError(
        "not_signed_in",
        "Please sign in first.",
      );
    }
    context.set("person", person);
    await next();
  };
}
