import { Binary, type Db, type MongoClient } from "mongodb";

import { durations } from "@/configuration/durations";

import {
  COLLECTION_NAMES,
  type ConnectionDocument,
  type ConnectionSpaceDocument,
  type CounterDocument,
  type SpaceDocument,
  type UptimeMinuteDocument,
} from "./collections";
import type { RequestIdentity } from "./request-identity";

const activeLocks = new Map<string, Promise<void>>();

/**
 * Scoped MongoDB request context carrying the caller's
 * identity and enforcing allowed space boundaries across
 * every repository call.
 */
export interface DatabaseTransaction {
  readonly db: Db;
  readonly identity: RequestIdentity | null;
  getPersonId(): Promise<string | null>;
  getConnectionId(): string | null;
  getAllowedSpaceIds(saving: boolean): Promise<string[]>;
  getTimeZone(): Promise<string>;
  lock(keys: string[]): Promise<void>;
  nextSequence(name: string): Promise<number>;
}

/**
 * The single entry point to MongoDB. Every request runs
 * through `runAs(identity, ...)` so access checks are
 * applied uniformly on every read and write.
 */
export class DatabaseGateway {
  constructor(
    private readonly client: MongoClient,
    private readonly database: Db,
  ) {}

  getDatabase(): Db {
    return this.database;
  }

  async runAs<Result>(
    identity: RequestIdentity,
    work: (
      transaction: DatabaseTransaction,
    ) => Promise<Result>,
  ): Promise<Result> {
    const releaseCallbacks: (() => void)[] = [];
    const context = this.createContext(
      identity,
      releaseCallbacks,
    );
    try {
      return await work(context);
    } finally {
      for (const release of releaseCallbacks.reverse()) {
        release();
      }
    }
  }

  runWithoutIdentity<Result>(
    work: (
      transaction: DatabaseTransaction,
    ) => Promise<Result>,
  ): Promise<Result> {
    return this.runAsInternal(null, work);
  }

  private async runAsInternal<Result>(
    identity: RequestIdentity | null,
    work: (
      transaction: DatabaseTransaction,
    ) => Promise<Result>,
  ): Promise<Result> {
    const releaseCallbacks: (() => void)[] = [];
    const context = this.createContext(
      identity,
      releaseCallbacks,
    );
    try {
      return await work(context);
    } finally {
      for (const release of releaseCallbacks.reverse()) {
        release();
      }
    }
  }

  async findConnectionIdByKeyHash(
    keyHash: Buffer,
  ): Promise<string | null> {
    const record = await this.database
      .collection<ConnectionDocument>(
        COLLECTION_NAMES.connections,
      )
      .findOne(
        {
          kind: "session_key",
          keyHash: new Binary(keyHash),
        },
        { projection: { _id: 1 } },
      );
    return record?._id ?? null;
  }

  async removeOldRecords(): Promise<void> {
    const now = Date.now();
    const activityCutoff = new Date(
      now - 90 * durations.oneDay * 1000,
    );
    const uptimeCutoff = new Date(
      now - 91 * durations.oneDay * 1000,
    );

    await this.database
      .collection(COLLECTION_NAMES.activity)
      .deleteMany({ at: { $lt: activityCutoff } });

    const expiredKeys = await this.database
      .collection<ConnectionDocument>(
        COLLECTION_NAMES.connections,
      )
      .find(
        {
          kind: "session_key",
          $or: [
            { lastUsedAt: { $lt: activityCutoff } },
            {
              lastUsedAt: null,
              createdAt: { $lt: activityCutoff },
            },
          ],
        },
        { projection: { _id: 1 } },
      )
      .toArray();
    if (expiredKeys.length > 0) {
      const expiredIds = expiredKeys.map((key) => key._id);
      await this.database
        .collection<ConnectionSpaceDocument>(
          COLLECTION_NAMES.connectionSpaces,
        )
        .deleteMany({ connectionId: { $in: expiredIds } });
      await this.database
        .collection<ConnectionDocument>(
          COLLECTION_NAMES.connections,
        )
        .deleteMany({ _id: { $in: expiredIds } });
    }

    await this.database
      .collection<UptimeMinuteDocument>(
        COLLECTION_NAMES.uptimeMinutes,
      )
      .deleteMany({ _id: { $lt: uptimeCutoff } });
  }

  async isReachable(): Promise<boolean> {
    try {
      await this.database.command({ ping: 1 });
      return true;
    } catch {
      return false;
    }
  }

  async close(): Promise<void> {
    await this.client.close();
  }

  private createContext(
    identity: RequestIdentity | null,
    releaseCallbacks: (() => void)[],
  ): DatabaseTransaction {
    let cachedPersonId: string | null | undefined;
    const heldLocks = new Set<string>();
    const database = this.database;

    const getPersonId = async (): Promise<string | null> => {
      if (cachedPersonId !== undefined) return cachedPersonId;
      if (!identity) {
        cachedPersonId = null;
        return null;
      }
      if (identity.kind === "person") {
        cachedPersonId = identity.personId;
        return cachedPersonId;
      }
      const connection = await database
        .collection<ConnectionDocument>(
          COLLECTION_NAMES.connections,
        )
        .findOne(
          { _id: identity.connectionId },
          { projection: { personId: 1 } },
        );
      cachedPersonId = connection?.personId ?? null;
      return cachedPersonId;
    };

    const getAllowedSpaceIds = async (
      saving: boolean,
    ): Promise<string[]> => {
      const personId = await getPersonId();
      if (!personId) return [];

      const ownedSpaces = await database
        .collection<SpaceDocument>(COLLECTION_NAMES.spaces)
        .find({ ownerId: personId }, { projection: { _id: 1 } })
        .toArray();
      const ownedIds = ownedSpaces.map((space) => space._id);

      if (!identity || identity.kind === "person") {
        return ownedIds;
      }

      const grants = await database
        .collection<ConnectionSpaceDocument>(
          COLLECTION_NAMES.connectionSpaces,
        )
        .find({
          connectionId: identity.connectionId,
          spaceId: { $in: ownedIds },
          ...(saving ? { canSave: true } : {}),
        })
        .toArray();
      return grants.map((grant) => grant.spaceId);
    };

    const getTimeZone = async (): Promise<string> => {
      const personId = await getPersonId();
      if (!personId) return "UTC";
      const user = await database
        .collection<{
          _id?: string;
          id?: string;
          time_zone?: string;
          timeZone?: string;
        }>("user")
        .findOne({ $or: [{ id: personId }, { _id: personId }] });
      return user?.timeZone ?? user?.time_zone ?? "UTC";
    };

    const lock = async (keys: string[]): Promise<void> => {
      const orderedKeys = [...new Set(keys)].toSorted(
        (first, second) => first.localeCompare(second, "en"),
      );
      for (const key of orderedKeys) {
        if (heldLocks.has(key)) continue;
        heldLocks.add(key);
        const release = await acquireLock(key);
        releaseCallbacks.push(release);
      }
    };

    const nextSequence = async (name: string): Promise<number> => {
      const result = await database
        .collection<CounterDocument>(COLLECTION_NAMES.counters)
        .findOneAndUpdate(
          { _id: name },
          { $inc: { sequence: 1 } },
          { upsert: true, returnDocument: "after" },
        );
      return result?.sequence ?? 1;
    };

    return {
      db: database,
      identity,
      getPersonId,
      getConnectionId: () =>
        identity?.kind === "connection"
          ? identity.connectionId
          : null,
      getAllowedSpaceIds,
      getTimeZone,
      lock,
      nextSequence,
    };
  }
}

async function acquireLock(key: string): Promise<() => void> {
  const previous = activeLocks.get(key) ?? Promise.resolve();
  let releaseLock: () => void = () => {};
  const current = new Promise<void>((resolve) => {
    releaseLock = resolve;
  });
  activeLocks.set(
    key,
    previous.then(() => current),
  );
  await previous;
  return () => {
    releaseLock();
    if (activeLocks.get(key) === current) {
      activeLocks.delete(key);
    }
  };
}
