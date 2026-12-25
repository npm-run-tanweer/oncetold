import { sql } from "kysely";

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

export class ConnectionsRepository {
  async list(
    transaction: DatabaseTransaction,
  ): Promise<ConnectionRow[]> {
    return transaction
      .selectFrom("connections")
      .selectAll()
      .orderBy("createdAt")
      .orderBy("id")
      .execute();
  }

  async listSpaces(
    transaction: DatabaseTransaction,
  ): Promise<ConnectionSpaceRow[]> {
    return transaction
      .selectFrom("connectionSpaces")
      .selectAll()
      .execute();
  }

  async listOwnSpaceIds(
    transaction: DatabaseTransaction,
  ): Promise<string[]> {
    const rows = await transaction
      .selectFrom("spaces")
      .select("id")
      .execute();
    return rows.map((row) => row.id);
  }

  /** Nothing, when the person has disconnected it. */
  async findActor(
    transaction: DatabaseTransaction,
    connectionId: string,
  ): Promise<ConnectionActorRow | undefined> {
    return transaction
      .selectFrom("connections")
      .where("id", "=", connectionId)
      .select([
        "personId",
        "clientId",
        "label",
        sql<string>`content.current_time_zone()`.as(
          "timeZone",
        ),
      ])
      .executeTakeFirst();
  }

  async readPersonTimeZone(
    transaction: DatabaseTransaction,
  ): Promise<string> {
    const result = await sql<{
      timeZone: string;
    }>`select content.current_time_zone() as time_zone`.execute(
      transaction,
    );
    return result.rows[0]?.timeZone ?? "UTC";
  }

  /** At most once a minute, to save writes. */
  async markAsUsed(
    transaction: DatabaseTransaction,
    connectionId: string,
  ): Promise<void> {
    await transaction
      .updateTable("connections")
      .set({ lastUsedAt: sql<Date>`now()` })
      .where("id", "=", connectionId)
      .where((expression) =>
        expression.or([
          expression("lastUsedAt", "is", null),
          expression(
            "lastUsedAt",
            "<",
            sql<Date>`now() - interval '1 minute'`,
          ),
        ]),
      )
      .execute();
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
    return transaction
      .insertInto("connections")
      .values(connection)
      .onConflict((conflict) =>
        conflict.column("id").doNothing(),
      )
      .returningAll()
      .executeTakeFirst();
  }

  async update(
    transaction: DatabaseTransaction,
    connectionId: string,
    changes: { label?: string; clientId?: string },
  ): Promise<ConnectionRow | undefined> {
    return transaction
      .updateTable("connections")
      .set(changes)
      .where("id", "=", connectionId)
      .returningAll()
      .executeTakeFirst();
  }

  async replaceSpaces(
    transaction: DatabaseTransaction,
    connectionId: string,
    spaces: { spaceId: string; canSave: boolean }[],
  ): Promise<void> {
    await transaction
      .deleteFrom("connectionSpaces")
      .where("connectionId", "=", connectionId)
      .execute();
    if (spaces.length === 0) return;
    await transaction
      .insertInto("connectionSpaces")
      .values(
        spaces.map((space) => ({ connectionId, ...space })),
      )
      .execute();
  }

  async remove(
    transaction: DatabaseTransaction,
    connectionId: string,
  ): Promise<number> {
    const result = await transaction
      .deleteFrom("connections")
      .where("id", "=", connectionId)
      .executeTakeFirst();
    return Number(result.numDeletedRows);
  }
}
