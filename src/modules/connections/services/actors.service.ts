import { ApplicationError } from "@/common/application-error";
import type { DatabaseTransaction } from "@/database/database-gateway";
import type { RequestIdentity } from "@/database/request-identity";

import { WEBSITE_LABEL } from "@/common/source-labels";
import type { ConnectionsRepository } from "../repository/connections.repository";
import type { Actor } from "../types/actor.types";

/** Looks up who is behind a request. */
export class ActorsService {
  constructor(
    private readonly repository: ConnectionsRepository,
  ) {}

  async loadActor(
    transaction: DatabaseTransaction,
    identity: RequestIdentity,
  ): Promise<Actor> {
    if (identity.kind === "person") {
      return {
        personId: identity.personId,
        connectionId: null,
        sourceLabel: WEBSITE_LABEL,
        timeZone:
          await this.repository.readPersonTimeZone(
            transaction,
          ),
      };
    }

    const { connectionId } = identity;
    const row = await this.repository.findActor(
      transaction,
      connectionId,
    );
    if (!row) {
      throw new ApplicationError(
        "not_signed_in",
        "This assistant is no longer connected.",
      );
    }
    await this.repository.markAsUsed(
      transaction,
      connectionId,
    );
    return {
      personId: row.personId,
      connectionId,
      sourceLabel: row.label,
      timeZone: row.timeZone,
    };
  }
}
