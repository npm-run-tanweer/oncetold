import { ApplicationError } from "@/common/application-error";
import { insertWithNewIdentifier } from "@/common/identifiers";
import type { DatabaseTransaction } from "@/database/database-gateway";
import type { Actor } from "@/modules/connections/types/actor.types";
import type { SpacesService } from "@/modules/spaces/services/spaces.service";

import type { PreparedText } from "../domain/fact-text";
import type { FactRow } from "../model/facts.model";
import type { FactsRepository } from "../repository/facts.repository";
import type { FactSubject } from "../types/fact-subject.types";
import type { FactKind } from "../types/facts.types";

/** The steps that different changes to facts share. */
export class FactChangesService {
  constructor(
    private readonly repository: FactsRepository,
    private readonly spacesService: SpacesService,
  ) {}

  /** Stores a fact, or finds the one that says the same. */
  async storeFact(
    transaction: DatabaseTransaction,
    {
      subject,
      kind,
      text,
      actor,
    }: {
      subject: FactSubject;
      kind: FactKind;
      text: PreparedText;
      actor: Actor;
    },
  ): Promise<{ fact: FactRow; isNew: boolean }> {
    return insertWithNewIdentifier("fact", async (id) => {
      const newFact = await this.repository.insertIfNew(
        transaction,
        {
          id,
          ...subject,
          ...text,
          kind,
          savedBy: actor.personId,
          savedVia: actor.connectionId,
          sourceLabel: actor.sourceLabel,
        },
      );
      if (newFact) return { fact: newFact, isNew: true };

      const knownFact =
        await this.repository.findCurrentByKey(
          transaction,
          subject,
          text.bodyKey,
        );
      return knownFact && { fact: knownFact, isNew: false };
    });
  }

  /** Ends facts. The remaining one takes over a pin. */
  async replaceFacts(
    transaction: DatabaseTransaction,
    endingFacts: FactRow[],
    remainingFact: FactRow,
    actor: Actor,
  ): Promise<void> {
    await this.repository.markAsReplaced(
      transaction,
      endingFacts.map((fact) => fact.id),
      remainingFact.id,
      {
        endedBy: actor.personId,
        endedLabel: actor.sourceLabel,
      },
    );
    await this.passOnPin(
      transaction,
      endingFacts,
      remainingFact,
    );
  }

  async passOnPin(
    transaction: DatabaseTransaction,
    endingFacts: FactRow[],
    remainingFact: FactRow,
  ): Promise<void> {
    if (
      !remainingFact.pinned &&
      endingFacts.some((fact) => fact.pinned)
    ) {
      await this.repository.setPinned(
        transaction,
        remainingFact.id,
        true,
      );
    }
  }

  async lockFact(
    transaction: DatabaseTransaction,
    factId: string,
    otherSpaceIds: string[] = [],
  ): Promise<FactRow> {
    const [fact] = await this.lockFacts(
      transaction,
      [factId],
      otherSpaceIds,
    );
    if (!fact) {
      throw new ApplicationError(
        "not_found",
        "This fact isn't there any more.",
      );
    }
    return fact;
  }

  /**
   * Waits for other changes to the spaces of these facts,
   * then reads the facts, because they may have changed.
   */
  async lockFacts(
    transaction: DatabaseTransaction,
    factIds: string[],
    otherSpaceIds: string[] = [],
  ): Promise<FactRow[]> {
    const factsBefore = await this.repository.listByIds(
      transaction,
      factIds,
    );
    const spaceIds = new Set([
      ...factsBefore.map((fact) => fact.spaceId),
      ...otherSpaceIds,
    ]);
    await this.spacesService.lockSpaces(transaction, [
      ...spaceIds,
    ]);
    const facts = await this.repository.listByIds(
      transaction,
      factIds,
    );
    if (facts.some((fact) => !spaceIds.has(fact.spaceId))) {
      throw new ApplicationError(
        "conflict",
        "This was moved at the same moment. Please try again.",
      );
    }
    return facts;
  }
}
