import type { Db } from "mongodb";

import {
  COLLECTION_NAMES,
  type ConnectionDocument,
  type ConnectionSpaceDocument,
  type FactDocument,
  type LookAlikeDocument,
  type ProjectDocument,
  type ProjectNameDocument,
  type SpaceDocument,
} from "@/database/collections";

const USER_RELATED_AUTH_COLLECTIONS = [
  "session",
  "account",
  "oauthClient",
  "oauthRefreshToken",
  "oauthAccessToken",
  "oauthConsent",
];

/** A person's own record in MongoDB auth & content collections. */
export class AccountsRepository {
  constructor(private readonly database: Db) {}

  async setTimeZone(
    personId: string,
    timeZone: string,
  ): Promise<void> {
    await this.database
      .collection("user")
      .updateOne(
        { $or: [{ id: personId }, { _id: personId as never }] },
        {
          $set: {
            timeZone,
            time_zone: timeZone,
            updatedAt: new Date(),
          },
        },
      );
  }

  /** Removes the person and everything they own across collections. */
  async remove(
    personId: string,
    email: string,
  ): Promise<void> {
    const suffix = `-otp-${email}`;
    await this.database
      .collection("verification")
      .deleteMany({
        identifier: {
          $regex: `${escapeRegex(suffix)}$`,
        },
      });

    const spaces = await this.database
      .collection<SpaceDocument>(COLLECTION_NAMES.spaces)
      .find(
        { ownerId: personId },
        { projection: { _id: 1 } },
      )
      .toArray();
    const spaceIds = spaces.map((s) => s._id);

    const connections = await this.database
      .collection<ConnectionDocument>(
        COLLECTION_NAMES.connections,
      )
      .find({ personId }, { projection: { _id: 1 } })
      .toArray();
    const connectionIds = connections.map((c) => c._id);

    if (spaceIds.length > 0) {
      const facts = await this.database
        .collection<FactDocument>(COLLECTION_NAMES.facts)
        .find(
          { spaceId: { $in: spaceIds } },
          { projection: { _id: 1 } },
        )
        .toArray();
      const factIds = facts.map((f) => f._id);

      await Promise.all([
        this.database
          .collection<ProjectDocument>(
            COLLECTION_NAMES.projects,
          )
          .deleteMany({ spaceId: { $in: spaceIds } }),
        this.database
          .collection<ProjectNameDocument>(
            COLLECTION_NAMES.projectNames,
          )
          .deleteMany({ spaceId: { $in: spaceIds } }),
        this.database
          .collection<FactDocument>(COLLECTION_NAMES.facts)
          .deleteMany({ spaceId: { $in: spaceIds } }),
        ...(factIds.length > 0
          ? [
              this.database
                .collection<LookAlikeDocument>(
                  COLLECTION_NAMES.lookAlikes,
                )
                .deleteMany({
                  $or: [
                    { newId: { $in: factIds } },
                    { oldId: { $in: factIds } },
                  ],
                }),
            ]
          : []),
        this.database
          .collection<SpaceDocument>(COLLECTION_NAMES.spaces)
          .deleteMany({ _id: { $in: spaceIds } }),
      ]);
    }

    if (connectionIds.length > 0) {
      await Promise.all([
        this.database
          .collection<ConnectionSpaceDocument>(
            COLLECTION_NAMES.connectionSpaces,
          )
          .deleteMany({
            connectionId: { $in: connectionIds },
          }),
        this.database
          .collection<ConnectionDocument>(
            COLLECTION_NAMES.connections,
          )
          .deleteMany({ _id: { $in: connectionIds } }),
      ]);
    }

    await this.database
      .collection(COLLECTION_NAMES.activity)
      .deleteMany({ personId });

    await Promise.all(
      USER_RELATED_AUTH_COLLECTIONS.map((collectionName) =>
        this.database
          .collection(collectionName)
          .deleteMany({ userId: personId }),
      ),
    );
    await this.database
      .collection("user")
      .deleteOne({
        $or: [{ id: personId }, { _id: personId as never }],
      });
  }
}

function escapeRegex(text: string): string {
  return text.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
}
