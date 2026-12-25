import { ApplicationError } from "@/common/application-error";
import { limits } from "@/configuration/limits";
import type {
  DatabaseGateway,
  DatabaseTransaction,
} from "@/database/database-gateway";
import type { RequestIdentity } from "@/database/request-identity";
import type { ActivityService } from "@/modules/activity/services/activity.service";
import type { ActorsService } from "@/modules/connections/services/actors.service";
import type { Actor } from "@/modules/connections/types/actor.types";
import type { SecretDetectionService } from "@/modules/secrets/services/secret-detection.service";
import type { SpacesService } from "@/modules/spaces/services/spaces.service";

import {
  readPinLimit,
  readSubject,
} from "../domain/fact-subjects";
import {
  findProblem,
  type PreparedText,
  prepareText,
} from "../domain/fact-text";
import { toFact } from "../helpers/to-fact";
import type { FactRow } from "../model/facts.model";
import type { FactsRepository } from "../repository/facts.repository";
import type {
  FactFilters,
  FactPage,
} from "../types/fact-filters.types";
import type {
  EditOutcome,
  FinishedFactResult,
  FinishFactsOutcome,
  FinishFactsRequest,
} from "../types/fact-history.types";
import type { Fact, FactKind } from "../types/facts.types";
import type { FactChangesService } from "./fact-changes.service";

export class FactsService {
  constructor(
    private readonly gateway: DatabaseGateway,
    private readonly repository: FactsRepository,
    private readonly factChangesService: FactChangesService,
    private readonly spacesService: SpacesService,
    private readonly actorsService: ActorsService,
    private readonly activityService: ActivityService,
    private readonly secretDetection: SecretDetectionService,
  ) {}

  async listFacts(
    personId: string,
    filters: FactFilters,
    offset: number,
  ): Promise<FactPage> {
    return this.gateway.runAs(
      { kind: "person", personId },
      (transaction) =>
        this.findFacts(transaction, filters, {
          offset,
          pageSize: limits.factsPerPage,
        }),
    );
  }

  /** Everything, with history, for the download. */
  async listAllFacts(personId: string): Promise<Fact[]> {
    return this.gateway.runAs(
      { kind: "person", personId },
      async (transaction) => {
        const rows =
          await this.repository.listAll(transaction);
        return rows.map((row) => toFact(row));
      },
    );
  }

  /** One page of facts, for a request that is under way. */
  async findFacts(
    transaction: DatabaseTransaction,
    filters: FactFilters,
    page: { offset: number; pageSize: number },
  ): Promise<FactPage> {
    const { rows, totalCount } = await this.repository.find(
      transaction,
      filters,
      {
        offset: page.offset,
        maximumCount: page.pageSize,
      },
    );
    const nextOffset = page.offset + rows.length;
    return {
      facts: rows.map((row) => toFact(row)),
      totalCount,
      nextOffset:
        rows.length > 0 && nextOffset < totalCount
          ? nextOffset
          : null,
    };
  }

  /** Every source that a person can filter facts by. */
  async listSourceLabels(
    personId: string,
  ): Promise<string[]> {
    return this.gateway.runAs(
      { kind: "person", personId },
      (transaction) =>
        this.repository.listSourceLabels(transaction),
    );
  }

  async getFact(
    personId: string,
    factId: string,
  ): Promise<Fact> {
    return this.gateway.runAs(
      { kind: "person", personId },
      (transaction) => this.readFact(transaction, factId),
    );
  }

  /** What a fact said before, the newest version first. */
  async listEarlierVersions(
    personId: string,
    factId: string,
  ): Promise<Fact[]> {
    return this.gateway.runAs(
      { kind: "person", personId },
      async (transaction) => {
        const rows =
          await this.repository.listWithEarlierVersions(
            transaction,
            [factId],
          );
        if (rows.length === 0) {
          throw createFactNotFoundError();
        }
        return rows
          .filter((row) => row.id !== factId)
          .map((row) => toFact(row));
      },
    );
  }

  /**
   * Saves a new version and keeps the old one in history.
   * If only the kind, capitals or the final full stop
   * differ, the fact is changed in place.
   */
  async editFact(
    personId: string,
    factId: string,
    changes: { text: string; kind: FactKind },
  ): Promise<EditOutcome> {
    const identity = { kind: "person", personId } as const;
    const text = prepareText(changes.text);
    return this.gateway.runAs(
      identity,
      async (transaction) => {
        const fact = await this.factChangesService.lockFact(
          transaction,
          factId,
        );
        await this.refuseUnfitText(
          text,
          changes.kind,
          fact.aboutPerson !== null,
        );
        if (fact.endedAt) {
          return this.readRepeatedEdit(
            transaction,
            fact,
            text,
          );
        }
        if (fact.bodyKey === text.bodyKey) {
          await this.repository.updateText(
            transaction,
            factId,
            {
              body: text.body,
              words: text.words,
              kind: changes.kind,
            },
          );
          return {
            fact: await this.readFact(transaction, factId),
            wasAlreadyKnown: false,
          };
        }

        const actor = await this.actorsService.loadActor(
          transaction,
          identity,
        );
        const { fact: newFact, isNew } =
          await this.factChangesService.storeFact(
            transaction,
            {
              subject: readSubject(fact),
              kind: changes.kind,
              text,
              actor,
            },
          );
        await this.factChangesService.replaceFacts(
          transaction,
          [fact],
          newFact,
          actor,
        );
        return {
          fact: await this.readFact(
            transaction,
            newFact.id,
          ),
          wasAlreadyKnown: !isNew,
        };
      },
    );
  }

  /** Pinned facts are always in the summary. */
  async setPinned(
    personId: string,
    factId: string,
    isPinned: boolean,
  ): Promise<void> {
    await this.gateway.runAs(
      { kind: "person", personId },
      async (transaction) => {
        const fact = await this.factChangesService.lockFact(
          transaction,
          factId,
        );
        if (fact.endedAt) {
          throw new ApplicationError(
            "conflict",
            "Only a current fact can be pinned, and this one is in history now.",
          );
        }
        if (fact.pinned === isPinned) return;

        const subject = readSubject(fact);
        const pinLimit = readPinLimit(subject);
        const pinnedCount =
          await this.repository.countPinned(
            transaction,
            subject,
          );
        if (isPinned && pinnedCount >= pinLimit) {
          throw new ApplicationError(
            "conflict",
            `Up to ${pinLimit} facts can be pinned here. Unpin one first.`,
          );
        }
        await this.repository.setPinned(
          transaction,
          factId,
          isPinned,
        );
      },
    );
  }

  /** Moves facts to history that nothing replaces. */
  async finishFacts(
    identity: RequestIdentity,
    request: FinishFactsRequest,
  ): Promise<FinishFactsOutcome> {
    return this.gateway.runAs(
      identity,
      async (transaction) => {
        const actor = await this.actorsService.loadActor(
          transaction,
          identity,
        );
        const factIds = [
          ...new Set(
            request.factIds.map((id) => id.trim()),
          ),
        ];
        const facts =
          await this.factChangesService.lockFacts(
            transaction,
            factIds,
          );
        const outcome = await this.finishLockedFacts(
          transaction,
          actor,
          facts,
          { ...request, factIds },
        );
        await this.recordFinishing(
          transaction,
          actor,
          facts,
          outcome,
        );
        return outcome;
      },
    );
  }

  private async finishLockedFacts(
    transaction: DatabaseTransaction,
    actor: Actor,
    facts: FactRow[],
    request: FinishFactsRequest,
  ): Promise<FinishFactsOutcome> {
    const [spaceId, ...otherSpaceIds] = new Set(
      facts.map((fact) => fact.spaceId),
    );
    if (otherSpaceIds.length > 0) {
      return {
        status: "refused",
        reason:
          "These facts are in different spaces. Finish the facts of one space at a time.",
      };
    }
    const refusal =
      spaceId &&
      (await this.spacesService.describeSavingRefusal(
        transaction,
        spaceId,
      ));
    if (refusal) {
      return { status: "refused", reason: refusal };
    }

    await this.repository.markAsFinished(
      transaction,
      facts.map((fact) => fact.id),
      request.reason,
      {
        endedBy: actor.personId,
        endedLabel: actor.sourceLabel,
      },
    );
    return {
      status: "done",
      results: request.factIds.map((factId) =>
        describeFinishedFact(
          factId,
          facts.find((fact) => fact.id === factId),
        ),
      ),
    };
  }

  private async recordFinishing(
    transaction: DatabaseTransaction,
    actor: Actor,
    facts: FactRow[],
    outcome: FinishFactsOutcome,
  ): Promise<void> {
    const projectIds = new Set(
      facts.map((fact) => fact.projectId),
    );
    const finishedCount =
      outcome.status === "done"
        ? outcome.results.filter(
            (result) => result.status === "finished",
          ).length
        : 0;
    await this.activityService.recordActivity(
      transaction,
      actor,
      {
        action: "finished",
        outcome: finishedCount > 0 ? "ok" : "refused",
        spaceId:
          outcome.status === "done"
            ? (facts[0]?.spaceId ?? null)
            : null,
        projectId:
          projectIds.size === 1
            ? (facts[0]?.projectId ?? null)
            : null,
        itemCount: finishedCount,
      },
    );
  }

  private async refuseUnfitText(
    text: PreparedText,
    kind: FactKind,
    isAboutPerson: boolean,
  ): Promise<void> {
    const problem =
      findProblem(text.body, kind, isAboutPerson) ??
      (await this.secretDetection.describeRefusal(
        text.body,
      ));
    if (problem) {
      throw new ApplicationError(
        "invalid_request",
        problem,
      );
    }
  }

  /**
   * The fact ended while the person was editing it. Nothing
   * is overwritten: they see the newer text first. Only the
   * second click on Save finds its own text there.
   */
  private async readRepeatedEdit(
    transaction: DatabaseTransaction,
    fact: FactRow,
    text: PreparedText,
  ): Promise<EditOutcome> {
    if (fact.endedReason !== "replaced") {
      throw new ApplicationError(
        "conflict",
        "This fact was marked as finished in the meantime. Restore it to edit it.",
      );
    }
    const newerFact =
      await this.repository.findCurrentSuccessor(
        transaction,
        fact.id,
      );
    if (newerFact?.bodyKey === text.bodyKey) {
      return {
        fact: await this.readFact(
          transaction,
          newerFact.id,
        ),
        wasAlreadyKnown: false,
      };
    }
    throw new ApplicationError(
      "conflict",
      newerFact
        ? `${newerFact.sourceLabel} replaced this fact in the meantime. It now says: “${newerFact.body}”`
        : "This fact was replaced in the meantime.",
      newerFact ? { newerFact: toFact(newerFact) } : {},
    );
  }

  private async readFact(
    transaction: DatabaseTransaction,
    factId: string,
  ): Promise<Fact> {
    const versions =
      await this.repository.listWithEarlierVersions(
        transaction,
        [factId],
      );
    const fact = versions.find((row) => row.id === factId);
    if (!fact) throw createFactNotFoundError();
    return toFact({
      ...fact,
      earlierVersionCount: versions.length - 1,
    });
  }
}

function createFactNotFoundError(): ApplicationError {
  return new ApplicationError(
    "not_found",
    "This fact isn't there any more.",
  );
}

function describeFinishedFact(
  factId: string,
  fact: FactRow | undefined,
): FinishedFactResult {
  if (fact && !fact.endedAt) {
    return { factId, status: "finished", text: fact.body };
  }
  return {
    factId,
    status: "unchanged",
    reason: explainUnchangedFact(fact),
    replacedById: fact?.replacedBy ?? undefined,
  };
}

function explainUnchangedFact(
  fact: FactRow | undefined,
): string {
  if (!fact) return "This fact isn't there any more.";
  return fact.replacedBy
    ? "This fact was already replaced by a newer one."
    : "This fact was already finished.";
}
