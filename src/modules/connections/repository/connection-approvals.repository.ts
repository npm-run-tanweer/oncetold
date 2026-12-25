import type { Db } from "mongodb";

const APPROVAL_COLLECTIONS = [
  "oauthAccessToken",
  "oauthRefreshToken",
  "oauthConsent",
];

/** The sign-in library's side of a connection. */
export class ConnectionApprovalsRepository {
  constructor(private readonly database: Db) {}

  async removeByConnection(
    connectionId: string,
  ): Promise<void> {
    await Promise.all(
      APPROVAL_COLLECTIONS.map((collectionName) =>
        this.database
          .collection(collectionName)
          .deleteMany({ referenceId: connectionId }),
      ),
    );
  }
}
