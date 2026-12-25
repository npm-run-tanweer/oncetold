import type { Context, Env } from "hono";
import { Hono } from "hono";

import type { SignedInPerson } from "@/modules/authentication/types/authentication.types";

/** What every request on the website's API carries. */
export interface PersonEnvironment extends Env {
  Variables: { person: SignedInPerson };
}

export type PersonContext = Context<PersonEnvironment>;

export type PersonRoutes = Hono<PersonEnvironment>;

/** Routes that only a signed-in person can reach. */
export function createPersonRoutes(): PersonRoutes {
  return new Hono<PersonEnvironment>();
}

export function readPersonId(
  context: PersonContext,
): string {
  return context.get("person").id;
}

/** A part of the address, such as an id. */
export function readParameter(
  context: PersonContext,
  name: string,
): string {
  return context.req.param(name) ?? "";
}
