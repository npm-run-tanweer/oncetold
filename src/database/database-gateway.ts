import type { Kysely, Transaction } from "kysely";
import { sql } from "kysely";

import type { DatabaseSchema } from "./database-schema";
import type { RequestIdentity } from "./request-identity";

export type DatabaseTransaction =
  Transaction<DatabaseSchema>;

/**
 * The only way to reach the database. Each piece of work
 * runs in one transaction that first says who is asking,
 * and Postgres checks every row against that identity.
 */
export class DatabaseGateway {
  constructor(
    private readonly websiteDatabase: Kysely<DatabaseSchema>,
    private readonly connectorDatabase: Kysely<DatabaseSchema>,
  ) {}

  async runAs<Result>(
    identity: RequestIdentity,
    work: (
      transaction: DatabaseTransaction,
    ) => Promise<Result>,
  ): Promise<Result> {
    const isPerson = identity.kind === "person";
    const database = isPerson
      ? this.websiteDatabase
      : this.connectorDatabase;
    const personId = isPerson ? identity.personId : "";
    const connectionId = isPerson
      ? ""
      : identity.connectionId;

    return database
      .transaction()
      .execute(async (transaction) => {
        await sql`
          select
            set_config('app.person_id', ${personId}, true),
            set_config('app.connection_id', ${connectionId}, true)
        `.execute(transaction);

        return work(transaction);
      });
  }

  /** For work that concerns nobody's facts. */
  runWithoutIdentity<Result>(
    work: (
      transaction: DatabaseTransaction,
    ) => Promise<Result>,
  ): Promise<Result> {
    return this.websiteDatabase.transaction().execute(work);
  }

  /** Finds the connection that an add-on key belongs to. */
  async findConnectionIdByKeyHash(
    keyHash: Buffer,
  ): Promise<string | null> {
    const result = await sql<{ id: string | null }>`
      select content.connection_for_key(${keyHash}) as id
    `.execute(this.connectorDatabase);

    return result.rows[0]?.id ?? null;
  }

  /** The daily clean-up. It needs no identity. */
  async removeOldRecords(): Promise<void> {
    await sql`select content.remove_old_records()`.execute(
      this.websiteDatabase,
    );
  }

  async isReachable(): Promise<boolean> {
    try {
      await Promise.all(
        [this.websiteDatabase, this.connectorDatabase].map(
          (database) => sql`select 1`.execute(database),
        ),
      );
      return true;
    } catch {
      return false;
    }
  }

  async close(): Promise<void> {
    await Promise.all([
      this.websiteDatabase.destroy(),
      this.connectorDatabase.destroy(),
    ]);
  }
}
