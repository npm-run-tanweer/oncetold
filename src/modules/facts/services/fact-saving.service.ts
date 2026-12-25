import type { NeedsChoice } from "@/common/choices";
import { limits } from "@/configuration/limits";
import type {
  DatabaseGateway,
  DatabaseTransaction,
} from "@/database/database-gateway";
import type { RequestIdentity } from "@/database/request-identity";
import type { ActivityService } from "@/modules/activity/services/activity.service";
import type { ActivityAction } from "@/modules/activity/types/activity.types";
import { createImportLabel } from "@/common/source-labels";
import type { ActorsService } from "@/modules/connections/services/actors.service";
import type { Actor } from "@/modules/connections/types/actor.types";
import type { ProjectsService } from "@/modules/projects/services/projects.service";
import type { Project } from "@/modules/projects/types/projects.types";
import type { SecretDetectionService } from "@/modules/secrets/services/secret-detection.service";
import type { SpacesService } from "@/modules/spaces/services/spaces.service";

import {
  belongsToSubject,
  readSubject,
} from "../domain/fact-subjects";
import {
  findProblem,
  prepareText,
} from "../domain/fact-text";
import type { FactRow } from "../model/facts.model";
import type { FactsRepository } from "../repository/facts.repository";
import type {
  CreateProjectOutcome,
  CreateProjectRequest,
  FactResult,
  FactToSave,
  SaveFactsOutcome,
  SaveFactsRequest,
  SimilarFact,
  StoredFactResult,
} from "../types/fact-saving.types";
import type { FactChangesService } from "./fact-changes.service";
import type { LookAlikesService } from "./look-alikes.service";

/** Where the facts of one request belong. */
interface Place {
  status: "found";
  spaceId: string;
  project: Project | null;
}

interface Refusal {
  status: "refused";
  reason: string;
}

interface StoredFact {
  fact: FactRow;
  isNew: boolean;
  result: StoredFactResult;
  /** Current facts that replaced the same fact before. */
  rivalFacts: FactRow[];
}

/** Saves facts. The steps are in the system design, 6. */
export class FactSavingService {
  constructor(
    private readonly gateway: DatabaseGateway,
    private readonly repository: FactsRepository,
    private readonly factChangesService: FactChangesService,
    private readonly lookAlikesService: LookAlikesService,
    private readonly projectsService: ProjectsService,
    private readonly spacesService: SpacesService,
    private readonly actorsService: ActorsService,
    private readonly activityService: ActivityService,
    private readonly secretDetection: SecretDetectionService,
  ) {}

  async saveFacts(
    identity: RequestIdentity,
    request: SaveFactsRequest,
    /** The assistant that pasted text comes from. */
    importedFrom?: string,
  ): Promise<SaveFactsOutcome> {
    return this.gateway.runAs(
      identity,
      async (transaction) => {
        const actor = await this.loadActor(
          transaction,
          identity,
          importedFrom,
        );
        const place = await this.findPlace(
          transaction,
          request,
        );
        const outcome =
          place.status === "found"
            ? await this.saveAtPlace(
                transaction,
                actor,
                place,
                request.facts,
              )
            : place;
        await this.recordSaving(
          transaction,
          actor,
          "saved",
          outcome,
          place,
        );
        return outcome;
      },
    );
  }

  /** Creates a project together with its first facts. */
  async createProject(
    identity: RequestIdentity,
    request: CreateProjectRequest,
  ): Promise<CreateProjectOutcome> {
    return this.gateway.runAs(
      identity,
      async (transaction) => {
        const actor = await this.loadActor(
          transaction,
          identity,
        );
        const { outcome, place, action } =
          await this.createProjectWithFacts(
            transaction,
            actor,
            request,
          );
        await this.recordSaving(
          transaction,
          actor,
          action,
          outcome,
          place,
        );
        return outcome;
      },
    );
  }

  private async createProjectWithFacts(
    transaction: DatabaseTransaction,
    actor: Actor,
    request: CreateProjectRequest,
  ): Promise<{
    outcome: CreateProjectOutcome;
    place?: Place;
    action: ActivityAction;
  }> {
    const action = "created_project";
    const accessRefusal =
      await this.refuseReadOnlyAccess(transaction);
    if (accessRefusal) {
      return { outcome: accessRefusal, action };
    }

    const resolution =
      await this.spacesService.resolveSpace(transaction, {
        space: request.space,
        purpose: "save",
      });
    if (resolution.status !== "found") {
      return { outcome: resolution, action };
    }

    const spaceId = resolution.space.id;
    const refusal = await this.findRefusal(
      transaction,
      spaceId,
      request.facts.length,
    );
    if (refusal) return { outcome: refusal, action };

    const creation =
      await this.projectsService.createProjectWithin(
        transaction,
        {
          spaceId,
          newProject: request,
          isSimilarAllowed: request.isSimilarAllowed,
        },
      );
    if (creation.status === "similar_exists") {
      return {
        outcome: { ...creation, results: [] },
        action,
      };
    }

    const place: Place = {
      status: "found",
      spaceId,
      project: creation.project,
    };
    return {
      outcome: {
        ...creation,
        results: await this.storeFacts(
          transaction,
          actor,
          place,
          request.facts,
        ),
      },
      place,
      action:
        creation.status === "created" ? action : "saved",
    };
  }

  private async saveAtPlace(
    transaction: DatabaseTransaction,
    actor: Actor,
    place: Place,
    facts: FactToSave[],
  ): Promise<SaveFactsOutcome> {
    const refusal = await this.findRefusal(
      transaction,
      place.spaceId,
      facts.length,
    );
    if (refusal) return refusal;

    // The project may have changed until the lock was free.
    const project =
      place.project &&
      (await this.projectsService.lockProject(
        transaction,
        place.project.id,
      ));
    return {
      status: "done",
      project,
      results: await this.storeFacts(
        transaction,
        actor,
        { ...place, project },
        facts,
      ),
    };
  }

  private async findPlace(
    transaction: DatabaseTransaction,
    request: SaveFactsRequest,
  ): Promise<Place | NeedsChoice | Refusal> {
    const accessRefusal =
      await this.refuseReadOnlyAccess(transaction);
    if (accessRefusal) return accessRefusal;

    if (request.project) {
      const resolution =
        await this.projectsService.resolveProject(
          transaction,
          {
            project: request.project,
            space: request.space,
            purpose: "save",
          },
        );
      return resolution.status === "found"
        ? {
            status: "found",
            spaceId: resolution.project.spaceId,
            project: resolution.project,
          }
        : resolution;
    }

    if (request.facts.some((fact) => !fact.isAboutPerson)) {
      return this.projectsService.askWhichProject(
        transaction,
        request.space,
      );
    }

    const resolution =
      await this.spacesService.resolveSpace(transaction, {
        space: request.space,
        purpose: "save",
      });
    return resolution.status === "found"
      ? {
          status: "found",
          spaceId: resolution.space.id,
          project: null,
        }
      : resolution;
  }

  /** Otherwise it would be asked where to save, in vain. */
  private async refuseReadOnlyAccess(
    transaction: DatabaseTransaction,
  ): Promise<Refusal | null> {
    const reason =
      await this.spacesService.describeReadOnlyAccess(
        transaction,
      );
    return reason ? { status: "refused", reason } : null;
  }

  /** Locks the space, so that its limit can't be passed. */
  private async findRefusal(
    transaction: DatabaseTransaction,
    spaceId: string,
    newFactCount: number,
  ): Promise<Refusal | null> {
    const refusal =
      await this.spacesService.describeSavingRefusal(
        transaction,
        spaceId,
      );
    if (refusal)
      return { status: "refused", reason: refusal };

    await this.spacesService.lockSpaces(transaction, [
      spaceId,
    ]);
    const factCount = await this.repository.countInSpace(
      transaction,
      spaceId,
    );
    return factCount + newFactCount > limits.factsPerSpace
      ? {
          status: "refused",
          reason: `This space is full. It can hold ${limits.factsPerSpace} facts, including history.`,
        }
      : null;
  }

  private async storeFacts(
    transaction: DatabaseTransaction,
    actor: Actor,
    place: Place,
    facts: FactToSave[],
  ): Promise<FactResult[]> {
    const outcomes: (StoredFact | Refusal)[] = [];
    for (const fact of facts) {
      outcomes.push(
        await this.storeFact(
          transaction,
          actor,
          place,
          fact,
        ),
      );
    }

    // Facts sent together were told apart by their sender.
    const factIds = outcomes.flatMap((outcome) =>
      "fact" in outcome ? [outcome.fact.id] : [],
    );
    const results: FactResult[] = [];
    for (const outcome of outcomes) {
      results.push(
        "fact" in outcome
          ? {
              ...outcome.result,
              similarFacts: await this.findSimilarFacts(
                transaction,
                outcome,
                factIds,
              ),
            }
          : outcome,
      );
    }
    return results;
  }

  private async storeFact(
    transaction: DatabaseTransaction,
    actor: Actor,
    place: Place,
    factToSave: FactToSave,
  ): Promise<StoredFact | Refusal> {
    const isAboutPerson = factToSave.isAboutPerson ?? false;
    const text = prepareText(factToSave.text);
    const problem =
      findProblem(
        text.body,
        factToSave.kind,
        isAboutPerson,
      ) ??
      (await this.secretDetection.describeRefusal(
        text.body,
      ));
    if (problem)
      return { status: "refused", reason: problem };

    const { fact, isNew } =
      await this.factChangesService.storeFact(transaction, {
        subject: {
          spaceId: place.spaceId,
          projectId: isAboutPerson
            ? null
            : (place.project?.id ?? null),
          aboutPerson: isAboutPerson
            ? actor.personId
            : null,
        },
        kind: factToSave.kind,
        text,
        actor,
      });
    const replacement = await this.replaceFacts(
      transaction,
      actor,
      fact,
      factToSave.replaces ?? [],
    );
    return {
      fact,
      isNew,
      rivalFacts: replacement.rivalFacts,
      result: {
        status: isNew ? "saved" : "already_known",
        factId: fact.id,
        replacedFactIds: replacement.replacedFactIds,
        notReplaced: replacement.notReplaced,
        similarFacts: [],
      },
    };
  }

  private async replaceFacts(
    transaction: DatabaseTransaction,
    actor: Actor,
    newFact: FactRow,
    requestedIds: string[],
  ): Promise<{
    replacedFactIds: string[];
    notReplaced: string[];
    rivalFacts: FactRow[];
  }> {
    const oldIds = [
      ...new Set(requestedIds.map((id) => id.trim())),
    ].filter((id) => id !== newFact.id);
    const oldFacts = new Map(
      (
        await this.repository.listByIds(transaction, oldIds)
      ).map((fact) => [fact.id, fact]),
    );

    const endingFacts: FactRow[] = [];
    const replacedFactIds: string[] = [];
    const notReplaced: string[] = [];
    const rivalFacts: FactRow[] = [];
    for (const oldId of oldIds) {
      const oldFact = oldFacts.get(oldId);
      if (!oldFact) {
        notReplaced.push(`${oldId} wasn't found.`);
      } else if (
        !belongsToSubject(oldFact, readSubject(newFact))
      ) {
        notReplaced.push(
          `${oldId} is about something else, so it stays as it is.`,
        );
      } else if (!oldFact.endedAt) {
        endingFacts.push(oldFact);
        replacedFactIds.push(oldId);
      } else if (oldFact.endedReason === "replaced") {
        const currentFact =
          await this.repository.findCurrentSuccessor(
            transaction,
            oldId,
          );
        if (currentFact?.id === newFact.id) {
          replacedFactIds.push(oldId);
        } else if (currentFact) {
          rivalFacts.push(currentFact);
          notReplaced.push(
            `${oldId} was already replaced by ${currentFact.id}. Both new facts are kept, so that the person can choose.`,
          );
        } else {
          notReplaced.push(
            `${oldId} was already replaced, and the fact that replaced it is finished.`,
          );
        }
      } else {
        notReplaced.push(
          `${oldId} is already marked as finished.`,
        );
      }
    }

    await this.factChangesService.replaceFacts(
      transaction,
      endingFacts,
      newFact,
      actor,
    );
    for (const rivalFact of rivalFacts) {
      await this.lookAlikesService.storePair(
        transaction,
        newFact.id,
        rivalFact.id,
      );
    }
    return { replacedFactIds, notReplaced, rivalFacts };
  }

  private async findSimilarFacts(
    transaction: DatabaseTransaction,
    { fact, isNew, rivalFacts }: StoredFact,
    factIdsOfRequest: string[],
  ): Promise<SimilarFact[]> {
    const similarFacts = isNew
      ? await this.lookAlikesService.recordLookAlikes(
          transaction,
          fact,
          factIdsOfRequest,
        )
      : [];
    const rivals = rivalFacts
      .filter(({ id }) =>
        similarFacts.every((similar) => similar.id !== id),
      )
      .map(({ id, body }) => ({ id, text: body }));
    return [...rivals, ...similarFacts];
  }

  private async loadActor(
    transaction: DatabaseTransaction,
    identity: RequestIdentity,
    importedFrom?: string,
  ): Promise<Actor> {
    const actor = await this.actorsService.loadActor(
      transaction,
      identity,
    );
    return importedFrom
      ? {
          ...actor,
          sourceLabel: createImportLabel(importedFrom),
        }
      : actor;
  }

  private async recordSaving(
    transaction: DatabaseTransaction,
    actor: Actor,
    action: ActivityAction,
    outcome: SaveFactsOutcome | CreateProjectOutcome,
    place?: Place | NeedsChoice | Refusal,
  ): Promise<void> {
    const results =
      "results" in outcome ? outcome.results : [];
    const isPlaceKnown = place?.status === "found";
    await this.activityService.recordActivity(
      transaction,
      actor,
      {
        action,
        outcome: readActivityOutcome(outcome, results),
        spaceId: isPlaceKnown ? place.spaceId : null,
        projectId: isPlaceKnown
          ? (place.project?.id ?? null)
          : null,
        itemCount: results.filter(
          (result) => result.status === "saved",
        ).length,
      },
    );
  }
}

function readActivityOutcome(
  outcome: SaveFactsOutcome | CreateProjectOutcome,
  results: FactResult[],
): "ok" | "refused" | "needs_choice" {
  switch (outcome.status) {
    case "needs_choice":
    case "similar_exists": {
      return "needs_choice";
    }
    case "refused": {
      return "refused";
    }
    case "created": {
      return "ok";
    }
    default: {
      const isEverythingRefused =
        results.length > 0 &&
        results.every(
          (result) => result.status === "refused",
        );
      return isEverythingRefused ? "refused" : "ok";
    }
  }
}
