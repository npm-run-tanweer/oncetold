import type { Pool } from "pg";

import type { RegisteredApplication } from "../types/approvals.types";

/** The apps that have registered with the sign-in library. */
export class ApplicationsRepository {
  constructor(private readonly signInPool: Pool) {}

  async listByClientIds(
    clientIds: string[],
  ): Promise<RegisteredApplication[]> {
    if (clientIds.length === 0) return [];
    const result =
      await this.signInPool.query<RegisteredApplication>(
        `select "clientId", name, "redirectUris" as "redirectAddresses"
           from auth."oauthClient"
          where "clientId" = any($1)`,
        [clientIds],
      );
    return result.rows;
  }

  /** The daily clean-up keeps apps that were in use. */
  async markAsUsed(clientId: string): Promise<void> {
    await this.signInPool.query(
      `update auth."oauthClient" set "updatedAt" = now()
        where "clientId" = $1 and "updatedAt" is not distinct from "createdAt"`,
      [clientId],
    );
  }
}
