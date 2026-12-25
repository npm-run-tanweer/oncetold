import type {
  DatabaseGateway,
  DatabaseTransaction,
} from "@/database/database-gateway";

import {
  readPinLimit,
  readSubject,
} from "../domain/fact-subjects";
import { toFact } from "../helpers/to-fact";
import type { FactRow } from "../model/facts.model";
import type { FactsRepository } from "../repository/facts.repository";
import type {
  RestoreOutcome,
  SkippedFact,
  UndoOutcome,
} from "../types/fact-history.types";
import type { Fact } from "../types/facts.types";
import type { FactChangesService } from "./fact-changes.service";

/** Takes changes back, and deletes for good. */
export class FactHistoryService {
  constructor(
    private readonly gateway: DatabaseGateway,
    private readonly repository: FactsRepository,
    private readonly factChangesService: FactChangesService,
  ) {}

  /**
   * Removes facts and brings back what they replaced. It
   * goes from newest to oldest, so a fact and the one it
   * replaced can be undone together.
   */
  async undoFacts(
    personId: string,
    factIds: string[],
  ): Promise<UndoOutcome> {
    return this.gateway.runAs(
      { kind: "person", personId },
      async (transaction) => {
        const facts =
          await this.factChangesService.lockFacts(
            transaction,
            factIds,
          );
        const removedFactIds: string[] = [];
        const restoredFactIds = new Set<string>();
        const skippedFacts: SkippedFact[] =
          listMissingFacts(factIds, facts);

        for (const { id } of sortFromNewest(facts)) {
          // An earlier step may have changed this fact.
          const [fact] = await this.repository.listByIds(
            transaction,
            [id],
          );
          if (!fact) continue;
          if (fact.replacedBy) {
            skippedFacts.push({
              factId: id,
              reason: "Something newer has replaced it.",
            });
            continue;
          }
          const restoredIds = await this.undoFact(
            transaction,
            fact,
          );
          for (const restoredId of restoredIds) {
            restoredFactIds.add(restoredId);
          }
          removedFactIds.push(id);
          restoredFactIds.delete(id);
        }

        const restoredRows =
          await this.repository.listByIds(transaction, [
            ...restoredFactIds,
          ]);
        return {
          removedFactIds,
          restoredFacts: restoredRows.map((row) =>
            toFact(row),
          ),
          skippedFacts,
        };
      },
    );
  }

  /** Makes finished facts current again. */
  async restoreFacts(
    personId: string,
    factIds: string[],
  ): Promise<RestoreOutcome> {
    return this.gateway.runAs(
      { kind: "person", personId },
      async (transaction) => {
        const facts =
          await this.factChangesService.lockFacts(
            transaction,
            factIds,
          );
        const restoredFactIds: string[] = [];
        const skippedFacts: SkippedFact[] =
          listMissingFacts(factIds, facts);

        for (const fact of sortFromNewest(facts)) {
          const reason = await this.explainNoRestore(
            transaction,
            fact,
          );
          if (reason) {
            skippedFacts.push({ factId: fact.id, reason });
            continue;
          }
          if (fact.endedAt) {
            await this.repository.makeCurrent(
              transaction,
              fact.id,
              fact.pinned,
            );
            await this.keepNewestPins(transaction, fact);
          }
          restoredFactIds.push(fact.id);
        }
        return { restoredFactIds, skippedFacts };
      },
    );
  }

  /** Everything that deleting these facts would remove. */
  async previewDeletion(
    personId: string,
    factIds: string[],
  ): Promise<Fact[]> {
    return this.gateway.runAs(
      { kind: "person", personId },
      async (transaction) => {
        const rows =
          await this.repository.listWithEarlierVersions(
            transaction,
            factIds,
          );
        return rows.map((row) => toFact(row));
      },
    );
  }

  /** Removes facts for good, with every earlier version. */
  async deleteFacts(
    personId: string,
    factIds: string[],
  ): Promise<{ deletedFactIds: string[] }> {
    return this.gateway.runAs(
      { kind: "person", personId },
      async (transaction) => {
        await this.factChangesService.lockFacts(
          transaction,
          factIds,
        );
        const versions =
          await this.repository.listWithEarlierVersions(
            transaction,
            factIds,
          );
        for (const factId of factIds) {
          await this.repository.remove(transaction, factId);
        }
        return {
          deletedFactIds: versions.map((row) => row.id),
        };
      },
    );
  }

  /** Returns the facts that are current again. */
  private async undoFact(
    transaction: DatabaseTransaction,
    fact: FactRow,
  ): Promise<string[]> {
    const restoredFactIds: string[] = [];
    // Out of the way first: what it replaced can say the
    // same, and only one of two such facts can be current.
    await this.repository.markAsFinished(
      transaction,
      [fact.id],
      "not_true",
      {
        endedBy: fact.savedBy,
        endedLabel: fact.sourceLabel,
      },
    );
    const replacedFacts =
      await this.repository.listDirectlyReplaced(
        transaction,
        fact.id,
      );
    for (const replacedFact of replacedFacts) {
      const sameFact =
        await this.repository.findCurrentByKey(
          transaction,
          readSubject(replacedFact),
          replacedFact.bodyKey,
        );
      if (sameFact) {
        await this.repository.setReplacedBy(
          transaction,
          replacedFact.id,
          sameFact.id,
        );
        continue;
      }
      await this.repository.makeCurrent(
        transaction,
        replacedFact.id,
        replacedFact.pinned && fact.pinned,
      );
      restoredFactIds.push(replacedFact.id);
    }
    // Last, because it takes whatever still leads to it.
    await this.repository.remove(transaction, fact.id);
    await this.keepNewestPins(transaction, fact);
    return restoredFactIds;
  }

  private async explainNoRestore(
    transaction: DatabaseTransaction,
    fact: FactRow,
  ): Promise<string | null> {
    if (fact.replacedBy) {
      return "Something newer has replaced it. Undo that one instead.";
    }
    const sameFact = await this.repository.findCurrentByKey(
      transaction,
      readSubject(fact),
      fact.bodyKey,
    );
    return sameFact && sameFact.id !== fact.id
      ? "The same text is already current."
      : null;
  }

  private async keepNewestPins(
    transaction: DatabaseTransaction,
    fact: FactRow,
  ): Promise<void> {
    const subject = readSubject(fact);
    await this.repository.keepNewestPins(
      transaction,
      subject,
      readPinLimit(subject),
    );
  }
}

function sortFromNewest(facts: FactRow[]): FactRow[] {
  return facts.toSorted(
    (first, second) =>
      second.createdAt.getTime() -
      first.createdAt.getTime(),
  );
}

function listMissingFacts(
  factIds: string[],
  facts: FactRow[],
): SkippedFact[] {
  return factIds
    .filter((id) => facts.every((fact) => fact.id !== id))
    .map((factId) => ({
      factId,
      reason: "It isn't there any more.",
    }));
}
