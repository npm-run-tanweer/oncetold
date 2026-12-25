import { ApplicationError } from "@/common/application-error";
import type {
  DatabaseGateway,
  DatabaseTransaction,
} from "@/database/database-gateway";
import type { ProjectsService } from "@/modules/projects/services/projects.service";
import type { Project } from "@/modules/projects/types/projects.types";

import { readPinLimit } from "../domain/fact-subjects";
import type { FactRow } from "../model/facts.model";
import type { FactsRepository } from "../repository/facts.repository";
import type { FactSubject } from "../types/fact-subject.types";
import type { FactChangesService } from "./fact-changes.service";

/** Moves facts between projects, and merges projects. */
export class FactMovingService {
  constructor(
    private readonly gateway: DatabaseGateway,
    private readonly repository: FactsRepository,
    private readonly factChangesService: FactChangesService,
    private readonly projectsService: ProjectsService,
  ) {}

  /** The earlier versions of the fact move with it. */
  async moveFact(
    personId: string,
    factId: string,
    projectId: string,
  ): Promise<void> {
    await this.gateway.runAs(
      { kind: "person", personId },
      async (transaction) => {
        const project =
          await this.projectsService.requireProject(
            transaction,
            projectId,
          );
        const fact = await this.factChangesService.lockFact(
          transaction,
          factId,
          [project.spaceId],
        );
        if (fact.projectId === projectId) return;
        if (fact.projectId === null) {
          throw new ApplicationError(
            "conflict",
            "This fact is about you, so it isn't part of a project.",
          );
        }
        if (fact.replacedBy) {
          throw new ApplicationError(
            "conflict",
            "Something newer has replaced this fact. Move that one instead.",
          );
        }
        const versions =
          await this.repository.listWithEarlierVersions(
            transaction,
            [factId],
          );
        await this.moveFacts(
          transaction,
          versions,
          await this.projectsService.requireProject(
            transaction,
            projectId,
          ),
        );
      },
    );
  }

  /** Turns two projects of one space into one. */
  async mergeProjects(
    personId: string,
    projectId: string,
    remainingProjectId: string,
  ): Promise<Project> {
    return this.gateway.runAs(
      { kind: "person", personId },
      async (transaction) => {
        const remainingProject =
          await this.projectsService.lockProject(
            transaction,
            remainingProjectId,
          );
        if (projectId === remainingProjectId) {
          return remainingProject;
        }
        const project =
          await this.projectsService.requireProject(
            transaction,
            projectId,
          );
        if (project.spaceId !== remainingProject.spaceId) {
          throw new ApplicationError(
            "conflict",
            "Only projects in the same space can be merged. Move one of them first.",
          );
        }
        const factIds =
          await this.repository.listIdsInProject(
            transaction,
            projectId,
          );
        await this.moveFacts(
          transaction,
          await this.repository.listByIds(
            transaction,
            factIds,
          ),
          remainingProject,
        );
        await this.projectsService.turnIntoMergedProject(
          transaction,
          projectId,
          remainingProjectId,
        );
        return this.projectsService.requireProject(
          transaction,
          remainingProjectId,
        );
      },
    );
  }

  /**
   * If the other project already says the same, that fact
   * stays and keeps both histories.
   */
  private async moveFacts(
    transaction: DatabaseTransaction,
    facts: FactRow[],
    project: Project,
  ): Promise<void> {
    const subject: FactSubject = {
      spaceId: project.spaceId,
      projectId: project.id,
      aboutPerson: null,
    };
    const movingFactIds: string[] = [];
    for (const fact of facts) {
      const sameFact = fact.endedAt
        ? undefined
        : await this.repository.findCurrentByKey(
            transaction,
            subject,
            fact.bodyKey,
          );
      if (!sameFact) {
        movingFactIds.push(fact.id);
        continue;
      }
      await this.factChangesService.passOnPin(
        transaction,
        [fact],
        sameFact,
      );
      await this.repository.pointHistoryTo(
        transaction,
        fact.id,
        sameFact.id,
      );
      await this.repository.remove(transaction, fact.id);
    }

    await this.repository.moveToProject(
      transaction,
      movingFactIds,
      project,
    );
    await this.repository.keepNewestPins(
      transaction,
      subject,
      readPinLimit(subject),
    );
  }
}
