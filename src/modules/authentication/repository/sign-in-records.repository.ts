import type { Db } from "mongodb";

const COLLECTIONS_WITH_EXPIRY = [
  "session",
  "verification",
  "oauthRefreshToken",
  "oauthAccessToken",
  "oauthClientAssertion",
];

/** Clean-up for expired Better Auth records in MongoDB. */
export class SignInRecordsRepository {
  constructor(private readonly database: Db) {}

  async removeExpired(): Promise<void> {
    const now = new Date();
    const weekAgo = new Date(
      now.getTime() - 7 * 24 * 60 * 60 * 1000,
    );

    await Promise.all(
      COLLECTIONS_WITH_EXPIRY.map((collectionName) =>
        this.database
          .collection(collectionName)
          .deleteMany({ expiresAt: { $lt: now } }),
      ),
    );

    await this.database
      .collection("oauthRefreshToken")
      .deleteMany({ revoked: { $lt: weekAgo } });

    const approvedClientIds = new Set(
      (await this.database
        .collection("oauthConsent")
        .distinct("clientId")) as string[],
    );
    const oldClients = await this.database
      .collection<{
        clientId: string;
        createdAt?: Date;
        updatedAt?: Date;
      }>("oauthClient")
      .find({ createdAt: { $lt: weekAgo } })
      .toArray();
    const removableIds = oldClients
      .filter((client) => {
        if (approvedClientIds.has(client.clientId)) {
          return false;
        }
        const isNeverUpdated =
          !client.updatedAt ||
          (client.createdAt &&
            client.updatedAt.getTime() ===
              client.createdAt.getTime());
        const isStaleCimd =
          client.clientId.startsWith("https://") &&
          client.updatedAt &&
          client.updatedAt < weekAgo;
        return Boolean(isNeverUpdated || isStaleCimd);
      })
      .map((client) => client.clientId);
    if (removableIds.length > 0) {
      await this.database
        .collection("oauthClient")
        .deleteMany({ clientId: { $in: removableIds } });
    }
  }
}
