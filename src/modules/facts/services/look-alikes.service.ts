import { ApplicationError } from "@/common/application-error";
import type {
  DatabaseGateway,
  DatabaseTransaction,
} from "@/database/database-gateway";
import type { ActorsService } from "@/modules/connections/services/actors.service";

import {
  belongsToSubject,
  readSubject,
} from "../domain/fact-subjects";
import { toFact } from "../helpers/to-fact";
import type { FactRow } from "../model/facts.model";
import type { FactsRepository } from "../repository/facts.repository";
import type { LookAlikesRepository } from "../repository/look-alikes.repository";
import type { SimilarFact } from "../types/fact-saving.types";
import type {
  LookAlikePair,
  LookAlikeSettlement,
} from "../types/look-alikes.types";
import type { FactChangesService } from "./fact-changes.service";

export class LookAlikesService {
  constructor(
    private readonly gateway: DatabaseGateway,
    private readonly repository: LookAlikesRepository,
    private readonly factsRepository: FactsRepository,
    private readonly factChangesService: FactChangesService,
    private readonly actorsService: ActorsService,
  ) {}

  /** Remembers the current facts that look like this one. */
  async recordLookAlikes(
    transaction: DatabaseTransaction,
    fact: FactRow,
    ignoredFactIds: string[],
  ): Promise<SimilarFact[]> {
    const similarFacts = await this.repository.findSimilar(
      transaction,
      fact,
      ignoredFactIds,
    );
    await this.repository.insertPairs(
      transaction,
      fact.id,
      similarFacts.map((similarFact) => similarFact.id),
    );
    return similarFacts.map(({ id, body }) => ({
      id,
      text: body,
    }));
  }

  /** Lets the person choose between two facts later. */
  async storePair(
    transaction: DatabaseTransaction,
    newerFactId: string,
    olderFactId: string,
  ): Promise<void> {
    await this.repository.insertPairs(
      transaction,
      newerFactId,
      [olderFactId],
    );
  }

  async listOpenPairs(
    personId: string,
    projectId?: string,
  ): Promise<LookAlikePair[]> {
    return this.gateway.runAs(
      { kind: "person", personId },
      async (transaction) => {
        const pairs = await this.repository.listOpenPairs(
          transaction,
          projectId,
        );
        const rows = await this.factsRepository.listByIds(
          transaction,
          pairs.flatMap(({ newId, oldId }) => [
            newId,
            oldId,
          ]),
        );
        const facts = new Map(
          rows.map((row) => [row.id, toFact(row)]),
        );
        return pairs
          .map(({ newId, oldId }) => ({
            newerFact: facts.get(newId),
            olderFact: facts.get(oldId),
          }))
          .filter(
            (pair): pair is LookAlikePair =>
              pair.newerFact !== undefined &&
              pair.olderFact !== undefined,
          );
      },
    );
  }

  /** Keeps both facts, or lets one replace the other. */
  async settlePair(
    personId: string,
    settlement: LookAlikeSettlement,
  ): Promise<void> {
    const { newerFactId, olderFactId, remainingFactId } =
      settlement;
    const identity = { kind: "person", personId } as const;
    await this.gateway.runAs(
      identity,
      async (transaction) => {
        if (remainingFactId === null) {
          await this.repository.keepBoth(
            transaction,
            newerFactId,
            olderFactId,
          );
          return;
        }

        const endingFactId =
          remainingFactId === newerFactId
            ? olderFactId
            : newerFactId;
        const remainingFact =
          await this.factChangesService.lockFact(
            transaction,
            remainingFactId,
          );
        const [endingFact] =
          await this.factsRepository.listByIds(
            transaction,
            [endingFactId],
          );
        // A second click changes nothing.
        if (endingFact?.replacedBy === remainingFact.id) {
          return;
        }
        if (
          !endingFact ||
          endingFact.endedAt ||
          remainingFact.endedAt ||
          !belongsToSubject(
            endingFact,
            readSubject(remainingFact),
          )
        ) {
          throw new ApplicationError(
            "conflict",
            "One of the two facts has changed in the meantime. Please look again.",
          );
        }
        await this.factChangesService.replaceFacts(
          transaction,
          [endingFact],
          remainingFact,
          await this.actorsService.loadActor(
            transaction,
            identity,
          ),
        );
      },
    );
  }
}
