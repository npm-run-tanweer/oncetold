import { Binary } from "mongodb";

import {
  COLLECTION_NAMES,
  type ConnectionDocument,
  type ConnectionSpaceDocument,
  type SpaceDocument,
} from "@/database/collections";
import type { DatabaseTransaction } from "@/database/database-gateway";

import type { ConnectionRow } from "../model/connections.model";
import type { Connection } from "../types/connections.types";

export interface ConnectionActorRow {
  personId: string;
  clientId: string | null;
  label: string;
  timeZone: string;
}

export interface ConnectionSpaceRow {
  connectionId: string;
  spaceId: string;
  canSave: boolean;
}

function toConnectionRow(
  document: ConnectionDocument,
): ConnectionRow {
  let keyHash: Buffer | null = null;
  if (document.keyHash instanceof Binary) {
    keyHash = Buffer.from(document.keyHash.buffer);
  } else if (Buffer.isBuffer(document.keyHash)) {
    keyHash = document.keyHash;
  }
  return {
    id: document._id,
    personId: document.personId,
    kind: document.kind,
    label: document.label,
    clientId: document.clientId,
    keyHash,
    createdAt: document.createdAt,
    lastUsedAt: document.lastUsedAt,
  };
}

export class ConnectionsRepository {
  async list(
    transaction: DatabaseTransaction,
  ): Promise<ConnectionRow[]> {
    const personId = await transaction.getPersonId();
    if (!personId) return [];
    const connectionId = transaction.getConnectionId();
    const filter: Record<string, unknown> = { personId };
    if (connectionId) filter._id = connectionId;

    const docs = await transaction.db
      .collection<ConnectionDocument>(
        COLLECTION_NAMES.connections,
      )
      .find(filter)
      .sort({ createdAt: 1, _id: 1 })
      .toArray();
    return docs.map((doc) => toConnectionRow(doc));
  }

  async listSpaces(
    transaction: DatabaseTransaction,
  ): Promise<ConnectionSpaceRow[]> {
    const connections = await this.list(transaction);
    if (connections.length === 0) return [];
    const ids = connections.map((item) => item.id);
    const docs = await transaction.db
      .collection<ConnectionSpaceDocument>(
        COLLECTION_NAMES.connectionSpaces,
      )
      .find({ connectionId: { $in: ids } })
      .toArray();
    return docs.map((doc) => ({
      connectionId: doc.connectionId,
      spaceId: doc.spaceId,
      canSave: doc.canSave,
    }));
  }

  async listOwnSpaceIds(
    transaction: DatabaseTransaction,
  ): Promise<string[]> {
    const personId = await transaction.getPersonId();
    if (!personId) return [];
    const spaces = await transaction.db
      .collection<SpaceDocument>(COLLECTION_NAMES.spaces)
      .find({ ownerId: personId }, { projection: { _id: 1 } })
      .toArray();
    return spaces.map((space) => space._id);
  }

  async findActor(
    transaction: DatabaseTransaction,
    connectionId: string,
  ): Promise<ConnectionActorRow | undefined> {
    const doc = await transaction.db
      .collection<ConnectionDocument>(
        COLLECTION_NAMES.connections,
      )
      .findOne({ _id: connectionId });
    if (!doc) return undefined;
    const timeZone = await transaction.getTimeZone();
    return {
      personId: doc.personId,
      clientId: doc.clientId,
      label: doc.label,
      timeZone,
    };
  }

  async readPersonTimeZone(
    transaction: DatabaseTransaction,
  ): Promise<string> {
    return transaction.getTimeZone();
  }

  async markAsUsed(
    transaction: DatabaseTransaction,
    connectionId: string,
  ): Promise<void> {
    const oneMinuteAgo = new Date(Date.now() - 60_000);
    await transaction.db
      .collection<ConnectionDocument>(
        COLLECTION_NAMES.connections,
      )
      .updateOne(
        {
          _id: connectionId,
          $or: [
            { lastUsedAt: null },
            { lastUsedAt: { $lt: oneMinuteAgo } },
          ],
        },
        { $set: { lastUsedAt: new Date() } },
      );
  }

  async insert(
    transaction: DatabaseTransaction,
    connection: {
      id: string;
      personId: string;
      kind: Connection["kind"];
      label: string;
      clientId: string | null;
      keyHash: Buffer | null;
    },
  ): Promise<ConnectionRow | undefined> {
    const collection =
      transaction.db.collection<ConnectionDocument>(
        COLLECTION_NAMES.connections,
      );
    const existing = await collection.findOne(
      { _id: connection.id },
      { projection: { _id: 1 } },
    );
    if (existing) return undefined;

    const doc: ConnectionDocument = {
      _id: connection.id,
      personId: connection.personId,
      kind: connection.kind,
      label: connection.label,
      clientId: connection.clientId,
      keyHash: connection.keyHash
        ? new Binary(connection.keyHash)
        : null,
      createdAt: new Date(),
      lastUsedAt: null,
    };
    await collection.insertOne(doc);
    return toConnectionRow(doc);
  }

  async update(
    transaction: DatabaseTransaction,
    connectionId: string,
    changes: { label?: string; clientId?: string },
  ): Promise<ConnectionRow | undefined> {
    const personId = await transaction.getPersonId();
    if (!personId) return undefined;
    const updated = await transaction.db
      .collection<ConnectionDocument>(
        COLLECTION_NAMES.connections,
      )
      .findOneAndUpdate(
        { _id: connectionId, personId },
        { $set: changes },
        { returnDocument: "after" },
      );
    return updated ? toConnectionRow(updated) : undefined;
  }

  async replaceSpaces(
    transaction: DatabaseTransaction,
    connectionId: string,
    spaces: { spaceId: string; canSave: boolean }[],
  ): Promise<void> {
    const collection =
      transaction.db.collection<ConnectionSpaceDocument>(
        COLLECTION_NAMES.connectionSpaces,
      );
    await collection.deleteMany({ connectionId });
    if (spaces.length === 0) return;
    await collection.insertMany(
      spaces.map((space) => ({
        _id: `${connectionId}:${space.spaceId}`,
        connectionId,
        spaceId: space.spaceId,
        canSave: space.canSave,
      })),
    );
  }

  async remove(
    transaction: DatabaseTransaction,
    connectionId: string,
  ): Promise<number> {
    const personId = await transaction.getPersonId();
    if (!personId || transaction.getConnectionId()) {
      return 0;
    }
    const result = await transaction.db
      .collection<ConnectionDocument>(
        COLLECTION_NAMES.connections,
      )
      .deleteOne({ _id: connectionId, personId });
    if (result.deletedCount === 0) return 0;
    await transaction.db
      .collection<ConnectionSpaceDocument>(
        COLLECTION_NAMES.connectionSpaces,
      )
      .deleteMany({ connectionId });
    return result.deletedCount;
  }
}
