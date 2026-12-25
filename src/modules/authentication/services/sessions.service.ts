import { ApplicationError } from "@/common/application-error";
import { durations } from "@/configuration/durations";

import type { SignedInPerson } from "../types/authentication.types";
import type { Authentication } from "./create-authentication";

/** Knows who is signed in on the website. */
export class SessionsService {
  constructor(
    private readonly authentication: Authentication,
  ) {}

  async readSignedInPerson(
    headers: Headers,
  ): Promise<SignedInPerson | null> {
    const result = await this.authentication.api.getSession(
      { headers },
    );
    if (!result) return null;

    const { user, session } = result;
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      timeZone: user.timeZone ?? null,
      sessionId: session.id,
      signedInAt: new Date(session.createdAt),
    };
  }

  /** For downloading everything and closing the account. */
  requireFreshSignIn(person: SignedInPerson): void {
    const secondsSinceSignIn =
      (Date.now() - person.signedInAt.getTime()) / 1000;
    if (secondsSinceSignIn > durations.freshSignIn) {
      throw new ApplicationError(
        "fresh_sign_in_needed",
        "Please confirm that it's you first.",
      );
    }
  }
}
