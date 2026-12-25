import type { Db } from "mongodb";

import type { RegisteredApplication } from "../types/approvals.types";

interface OAuthClientRecord {
  clientId: string;
  name?: string | null;
  redirectUris?: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

/** The apps registered with Better Auth in MongoDB. */
export class ApplicationsRepository {
  constructor(private readonly database: Db) {}

  async listByClientIds(
    clientIds: string[],
  ): Promise<RegisteredApplication[]> {
    if (clientIds.length === 0) return [];
    const docs = await this.database
      .collection<OAuthClientRecord>("oauthClient")
      .find({ clientId: { $in: clientIds } })
      .toArray();
    return docs.map((doc) => ({
      clientId: doc.clientId,
      name: doc.name ?? null,
      redirectAddresses: doc.redirectUris ?? [],
    }));
  }

  async markAsUsed(clientId: string): Promise<void> {
    const doc = await this.database
      .collection<OAuthClientRecord>("oauthClient")
      .findOne({ clientId });
    if (!doc) return;
    const isUntouched =
      !doc.updatedAt ||
      (doc.createdAt &&
        doc.updatedAt.getTime() ===
          doc.createdAt.getTime());
    if (!isUntouched) return;
    await this.database
      .collection<OAuthClientRecord>("oauthClient")
      .updateOne(
        { clientId },
        { $set: { updatedAt: new Date() } },
      );
  }
}
