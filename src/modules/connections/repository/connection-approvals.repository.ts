import type { Pool } from "pg";

/** Tables that hold what an app can renew access with. */
const APPROVAL_TABLES = [
  "oauthAccessToken",
  "oauthRefreshToken",
  "oauthConsent",
];

/** The sign-in library's side of a connection. */
export class ConnectionApprovalsRepository {
  constructor(private readonly signInPool: Pool) {}

  async removeByConnection(
    connectionId: string,
  ): Promise<void> {
    for (const table of APPROVAL_TABLES) {
      await this.signInPool.query(
        `delete from auth."${table}" where "referenceId" = $1`,
        [connectionId],
      );
    }
  }
}
