import { type Insertable, sql } from "kysely";

import { limits } from "@/configuration/limits";
import type { DatabaseTransaction } from "@/database/database-gateway";

import type {
  FactRow,
  FactsTable,
} from "../model/facts.model";
import type { FactFilters } from "../types/fact-filters.types";
import type { FactSubject } from "../types/fact-subject.types";
import type { FinishReason } from "../types/facts.types";

export interface FactWithVersionsRow extends FactRow {
  earlierVersionCount: number;
}

export interface FactEnding {
  /** Null when that person has deleted their account. */
  endedBy: string | null;
  endedLabel: string;
}

/** The moment of the change, not of the transaction. */
const currentMoment = sql<Date>`clock_timestamp()`;

export class FactsRepository {
  /** Returns nothing for a repeat or an id that is taken. */
  async insertIfNew(
    transaction: DatabaseTransaction,
    fact: Omit<Insertable<FactsTable>, "createdAt">,
  ): Promise<FactRow | undefined> {
    return transaction
      .insertInto("facts")
      .values({ ...fact, createdAt: currentMoment })
      .onConflict((conflict) => conflict.doNothing())
      .returningAll()
      .executeTakeFirst();
  }

  async findCurrentByKey(
    transaction: DatabaseTransaction,
    subject: FactSubject,
    bodyKey: string,
  ): Promise<FactRow | undefined> {
    return this.selectCurrent(transaction, subject)
      .where("bodyKey", "=", bodyKey)
      .executeTakeFirst();
  }

  async listByIds(
    transaction: DatabaseTransaction,
    factIds: string[],
  ): Promise<FactRow[]> {
    return factIds.length === 0
      ? []
      : transaction
          .selectFrom("facts")
          .where("id", "in", factIds)
          .selectAll()
          .execute();
  }

  async listAll(
    transaction: DatabaseTransaction,
  ): Promise<FactRow[]> {
    return transaction
      .selectFrom("facts")
      .selectAll()
      .orderBy("createdAt", "desc")
      .orderBy("id")
      .execute();
  }

  /** The facts, with the number of versions before each. */
  async find(
    transaction: DatabaseTransaction,
    filters: FactFilters,
    page: { offset: number; maximumCount: number },
  ): Promise<{
    rows: FactWithVersionsRow[];
    totalCount: number;
  }> {
    const searchTerms = filters.searchTerms ?? [];
    const matchCounts = sql<{
      matchedCount: number;
      exactCount: number;
    }>`(
      select count(*) filter (
               where term = any(facts.words)
                  or word_similarity(term, facts.body_key) >= ${limits.similarityOfWords}
             )::int as matched_count,
             count(*) filter (where term = any(facts.words))::int as exact_count
        from unnest(${searchTerms}::text[]) as term
    )`;

    const matches = transaction
      .selectFrom("facts")
      .innerJoinLateral(matchCounts.as("matches"), (join) =>
        join.onTrue(),
      )
      .$if(searchTerms.length > 0, (query) =>
        query.where("matches.matchedCount", ">", 0),
      )
      .$if(filters.spaceId !== undefined, (query) =>
        query.where(
          "facts.spaceId",
          "=",
          filters.spaceId ?? "",
        ),
      )
      .$if(filters.projectId !== undefined, (query) =>
        query.where(
          "facts.projectId",
          "=",
          filters.projectId ?? "",
        ),
      )
      .$if(filters.isAboutPerson !== undefined, (query) =>
        query.where(
          "facts.aboutPerson",
          filters.isAboutPerson ? "is not" : "is",
          null,
        ),
      )
      .$if(filters.kinds !== undefined, (query) =>
        query.where(
          "facts.kind",
          "in",
          filters.kinds ?? [],
        ),
      )
      .$if(filters.sourceLabel !== undefined, (query) =>
        query.where(
          "facts.sourceLabel",
          "=",
          filters.sourceLabel ?? "",
        ),
      )
      .$if(filters.savedFrom !== undefined, (query) =>
        query.where(
          "facts.createdAt",
          ">=",
          filters.savedFrom ?? new Date(),
        ),
      )
      .$if(filters.savedUntil !== undefined, (query) =>
        query.where(
          "facts.createdAt",
          "<",
          filters.savedUntil ?? new Date(),
        ),
      )
      .$if(filters.state !== "all", (query) =>
        query.where(
          "facts.endedAt",
          filters.state === "current" ? "is" : "is not",
          null,
        ),
      );

    const [rows, total] = await Promise.all([
      matches
        .selectAll("facts")
        .select(
          this.countEarlierVersions().as(
            "earlierVersionCount",
          ),
        )
        .orderBy("matches.matchedCount", "desc")
        .orderBy("matches.exactCount", "desc")
        .orderBy("facts.pinned", "desc")
        .orderBy(
          sql`coalesce(facts.ended_at, facts.created_at) desc`,
        )
        .orderBy("facts.id")
        .offset(page.offset)
        .limit(page.maximumCount)
        .execute(),
      matches
        .select(sql<number>`count(*)::int`.as("total"))
        .executeTakeFirstOrThrow(),
    ]);
    return { rows, totalCount: total.total };
  }

  async countInSpace(
    transaction: DatabaseTransaction,
    spaceId: string,
  ): Promise<number> {
    const row = await transaction
      .selectFrom("facts")
      .where("spaceId", "=", spaceId)
      .select(sql<number>`count(*)::int`.as("total"))
      .executeTakeFirstOrThrow();
    return row.total;
  }

  async markAsReplaced(
    transaction: DatabaseTransaction,
    factIds: string[],
    newFactId: string,
    ending: FactEnding,
  ): Promise<void> {
    if (factIds.length === 0) return;
    await transaction
      .updateTable("facts")
      .set({
        endedAt: currentMoment,
        endedReason: "replaced",
        replacedBy: newFactId,
        ...ending,
      })
      .where("id", "in", factIds)
      .where("endedAt", "is", null)
      .execute();
  }

  async markAsFinished(
    transaction: DatabaseTransaction,
    factIds: string[],
    reason: FinishReason,
    ending: FactEnding,
  ): Promise<void> {
    if (factIds.length === 0) return;
    await transaction
      .updateTable("facts")
      .set({
        endedAt: currentMoment,
        endedReason: reason,
        ...ending,
      })
      .where("id", "in", factIds)
      .where("endedAt", "is", null)
      .execute();
  }

  async makeCurrent(
    transaction: DatabaseTransaction,
    factId: string,
    isPinned: boolean,
  ): Promise<void> {
    await transaction
      .updateTable("facts")
      .set({
        endedAt: null,
        endedReason: null,
        replacedBy: null,
        endedBy: null,
        endedLabel: null,
        pinned: isPinned,
      })
      .where("id", "=", factId)
      .execute();
  }

  async setPinned(
    transaction: DatabaseTransaction,
    factId: string,
    isPinned: boolean,
  ): Promise<void> {
    await transaction
      .updateTable("facts")
      .set({ pinned: isPinned })
      .where("id", "=", factId)
      .execute();
  }

  async countPinned(
    transaction: DatabaseTransaction,
    subject: FactSubject,
  ): Promise<number> {
    const rows = await this.selectCurrent(
      transaction,
      subject,
    )
      .where("pinned", "=", true)
      .clearSelect()
      .select("id")
      .execute();
    return rows.length;
  }

  /** After a merge or an undo, the newest pins stay. */
  async keepNewestPins(
    transaction: DatabaseTransaction,
    subject: FactSubject,
    maximumCount: number,
  ): Promise<void> {
    const extraPins = await this.selectCurrent(
      transaction,
      subject,
    )
      .where("pinned", "=", true)
      .clearSelect()
      .select("id")
      .orderBy("createdAt", "desc")
      .orderBy("id")
      .offset(maximumCount)
      .execute();
    for (const { id } of extraPins) {
      await this.setPinned(transaction, id, false);
    }
  }

  async updateText(
    transaction: DatabaseTransaction,
    factId: string,
    changes: Pick<FactRow, "body" | "kind" | "words">,
  ): Promise<void> {
    await transaction
      .updateTable("facts")
      .set(changes)
      .where("id", "=", factId)
      .execute();
  }

  /** Facts that this one replaced itself, newest first. */
  async listDirectlyReplaced(
    transaction: DatabaseTransaction,
    factId: string,
  ): Promise<FactRow[]> {
    return transaction
      .selectFrom("facts")
      .where("replacedBy", "=", factId)
      .selectAll()
      .orderBy("createdAt", "desc")
      .orderBy("id")
      .execute();
  }

  /** The facts and every version they replaced. */
  async listWithEarlierVersions(
    transaction: DatabaseTransaction,
    factIds: string[],
  ): Promise<FactRow[]> {
    return factIds.length === 0
      ? []
      : transaction
          .withRecursive("versions", (query) =>
            query
              .selectFrom("facts")
              .where("id", "in", factIds)
              .select("id")
              .union(
                query
                  .selectFrom("facts")
                  .innerJoin(
                    "versions",
                    "versions.id",
                    "facts.replacedBy",
                  )
                  .select("facts.id"),
              ),
          )
          .selectFrom("facts")
          .innerJoin("versions", "versions.id", "facts.id")
          .selectAll("facts")
          .orderBy("facts.createdAt", "desc")
          .orderBy("facts.id")
          .execute();
  }

  /** The current fact at the end of the replacements. */
  async findCurrentSuccessor(
    transaction: DatabaseTransaction,
    factId: string,
  ): Promise<FactRow | undefined> {
    return transaction
      .withRecursive("successors", (query) =>
        query
          .selectFrom("facts")
          .where("id", "=", factId)
          .select(["id", "replacedBy"])
          .union(
            query
              .selectFrom("facts")
              .innerJoin(
                "successors",
                "successors.replacedBy",
                "facts.id",
              )
              .select(["facts.id", "facts.replacedBy"]),
          ),
      )
      .selectFrom("facts")
      .innerJoin("successors", "successors.id", "facts.id")
      .where("facts.endedAt", "is", null)
      .selectAll("facts")
      .executeTakeFirst();
  }

  async pointHistoryTo(
    transaction: DatabaseTransaction,
    oldFactId: string,
    remainingFactId: string,
  ): Promise<void> {
    await transaction
      .updateTable("facts")
      .set({ replacedBy: remainingFactId })
      .where("replacedBy", "=", oldFactId)
      .execute();
  }

  async setReplacedBy(
    transaction: DatabaseTransaction,
    factId: string,
    newFactId: string,
  ): Promise<void> {
    await transaction
      .updateTable("facts")
      .set({ replacedBy: newFactId })
      .where("id", "=", factId)
      .execute();
  }

  async moveToProject(
    transaction: DatabaseTransaction,
    factIds: string[],
    project: { id: string; spaceId: string },
  ): Promise<void> {
    if (factIds.length === 0) return;
    await transaction
      .updateTable("facts")
      .set({
        projectId: project.id,
        spaceId: project.spaceId,
      })
      .where("id", "in", factIds)
      .execute();
  }

  async listIdsInProject(
    transaction: DatabaseTransaction,
    projectId: string,
  ): Promise<string[]> {
    const rows = await transaction
      .selectFrom("facts")
      .where("projectId", "=", projectId)
      .select("id")
      .execute();
    return rows.map((row) => row.id);
  }

  /** The database removes the earlier versions with it. */
  async remove(
    transaction: DatabaseTransaction,
    factId: string,
  ): Promise<void> {
    await transaction
      .deleteFrom("facts")
      .where("id", "=", factId)
      .execute();
  }

  async listSourceLabels(
    transaction: DatabaseTransaction,
  ): Promise<string[]> {
    const rows = await transaction
      .selectFrom("facts")
      .select("sourceLabel")
      .distinct()
      .orderBy("sourceLabel")
      .execute();
    return rows.map((row) => row.sourceLabel);
  }

  private selectCurrent(
    transaction: DatabaseTransaction,
    subject: FactSubject,
  ) {
    return transaction
      .selectFrom("facts")
      .where("spaceId", "=", subject.spaceId)
      .where((expression) =>
        subject.projectId === null
          ? expression(
              "aboutPerson",
              "=",
              subject.aboutPerson,
            )
          : expression("projectId", "=", subject.projectId),
      )
      .where("endedAt", "is", null)
      .selectAll();
  }

  private countEarlierVersions() {
    return sql<number>`(
      with recursive versions as (
        select earlier.id from content.facts as earlier
         where earlier.replaced_by = facts.id
        union
        select earlier.id from content.facts as earlier
          join versions on earlier.replaced_by = versions.id
      )
      select count(*)::int from versions
    )`;
  }
}
