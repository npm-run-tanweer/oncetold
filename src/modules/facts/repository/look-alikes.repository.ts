import { sql } from "kysely";

import { limits } from "@/configuration/limits";
import type { DatabaseTransaction } from "@/database/database-gateway";

import type { FactRow } from "../model/facts.model";

export class LookAlikesRepository {
  /** Current facts about the same thing, closest first. */
  async findSimilar(
    transaction: DatabaseTransaction,
    fact: FactRow,
    ignoredFactIds: string[],
  ): Promise<FactRow[]> {
    const score = sql<number>`similarity(facts.body_key, ${fact.bodyKey})`;
    return transaction
      .selectFrom("facts")
      .where("spaceId", "=", fact.spaceId)
      .where((expression) =>
        fact.projectId === null
          ? expression("aboutPerson", "=", fact.aboutPerson)
          : expression("projectId", "=", fact.projectId),
      )
      .where("endedAt", "is", null)
      .where("id", "not in", [fact.id, ...ignoredFactIds])
      .where(score, ">=", limits.similarityOfLookAlikes)
      .selectAll()
      .orderBy(score, "desc")
      .orderBy("createdAt", "desc")
      .orderBy("id")
      .limit(limits.lookAlikesPerFact)
      .execute();
  }

  async insertPairs(
    transaction: DatabaseTransaction,
    newerFactId: string,
    olderFactIds: string[],
  ): Promise<void> {
    if (olderFactIds.length === 0) return;
    await transaction
      .insertInto("lookAlikes")
      .values(
        olderFactIds.map((olderFactId) => ({
          newId: newerFactId,
          oldId: olderFactId,
        })),
      )
      .onConflict((conflict) => conflict.doNothing())
      .execute();
  }

  /** Pairs of current facts that nobody has settled yet. */
  async listOpenPairs(
    transaction: DatabaseTransaction,
    projectId?: string,
  ): Promise<{ newId: string; oldId: string }[]> {
    return (
      transaction
        .selectFrom("lookAlikes")
        .innerJoin(
          "facts as newer",
          "newer.id",
          "lookAlikes.newId",
        )
        .innerJoin(
          "facts as older",
          "older.id",
          "lookAlikes.oldId",
        )
        .where("lookAlikes.keptAt", "is", null)
        .where("newer.endedAt", "is", null)
        .where("older.endedAt", "is", null)
        // A fact may have moved to another project since.
        .where(
          sql<boolean>`newer.space_id = older.space_id
          and newer.project_id is not distinct from older.project_id`,
        )
        .$if(projectId !== undefined, (query) =>
          query.where(
            "newer.projectId",
            "=",
            projectId ?? "",
          ),
        )
        .select(["lookAlikes.newId", "lookAlikes.oldId"])
        .orderBy("newer.createdAt", "desc")
        .orderBy("older.createdAt", "desc")
        .execute()
    );
  }

  async keepBoth(
    transaction: DatabaseTransaction,
    newerFactId: string,
    olderFactId: string,
  ): Promise<void> {
    await transaction
      .updateTable("lookAlikes")
      .set({ keptAt: sql<Date>`now()` })
      .where("newId", "=", newerFactId)
      .where("oldId", "=", olderFactId)
      .execute();
  }
}
