import { sql } from "kysely";

import type { DatabaseTransaction } from "@/database/database-gateway";

import type { SpaceRow } from "../model/spaces.model";
import type { OpenSpace } from "../types/spaces.types";

export interface SpaceWithCountsRow extends SpaceRow {
  projectCount: number;
  currentFactCount: number;
}

export class SpacesRepository {
  async listWithCounts(
    transaction: DatabaseTransaction,
  ): Promise<SpaceWithCountsRow[]> {
    return transaction
      .selectFrom("spaces")
      .selectAll("spaces")
      .select((expression) => [
        expression
          .selectFrom("projects")
          .whereRef("projects.spaceId", "=", "spaces.id")
          .where("projects.mergedInto", "is", null)
          .select(sql<number>`count(*)::int`.as("total"))
          .$asScalar()
          .$notNull()
          .as("projectCount"),
        expression
          .selectFrom("facts")
          .whereRef("facts.spaceId", "=", "spaces.id")
          .where("facts.endedAt", "is", null)
          .select(sql<number>`count(*)::int`.as("total"))
          .$asScalar()
          .$notNull()
          .as("currentFactCount"),
      ])
      .orderBy("spaces.createdAt")
      .orderBy("spaces.id")
      .execute();
  }

  /** The spaces this request may open, by name. */
  async listOpen(
    transaction: DatabaseTransaction,
  ): Promise<OpenSpace[]> {
    return transaction
      .selectFrom("spaces")
      .select([
        "spaces.id",
        "spaces.name",
        sql<boolean>`spaces.id in (select content.allowed_spaces(true))`.as(
          "isOpenForSaving",
        ),
      ])
      .orderBy("spaces.name")
      .execute();
  }

  async insert(
    transaction: DatabaseTransaction,
    space: { id: string; ownerId: string; name: string },
  ): Promise<SpaceRow | undefined> {
    return transaction
      .insertInto("spaces")
      .values(space)
      .onConflict((conflict) =>
        conflict.column("id").doNothing(),
      )
      .returningAll()
      .executeTakeFirst();
  }

  async rename(
    transaction: DatabaseTransaction,
    spaceId: string,
    name: string,
  ): Promise<SpaceRow | undefined> {
    return transaction
      .updateTable("spaces")
      .set({ name })
      .where("id", "=", spaceId)
      .returningAll()
      .executeTakeFirst();
  }

  async remove(
    transaction: DatabaseTransaction,
    spaceId: string,
  ): Promise<number> {
    const result = await transaction
      .deleteFrom("spaces")
      .where("id", "=", spaceId)
      .executeTakeFirst();
    return Number(result.numDeletedRows);
  }

  /**
   * Makes changes to a space happen one after the other.
   * Always in the same order, so two moves can't block
   * each other.
   */
  async lock(
    transaction: DatabaseTransaction,
    spaceIds: string[],
  ): Promise<void> {
    const orderedIds = [...new Set(spaceIds)].toSorted(
      (first, second) => first.localeCompare(second, "en"),
    );
    for (const spaceId of orderedIds) {
      await sql`select pg_advisory_xact_lock(hashtextextended(${spaceId}, 0))`.execute(
        transaction,
      );
    }
  }
}
