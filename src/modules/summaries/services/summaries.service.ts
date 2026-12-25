import type {
  DatabaseGateway,
  DatabaseTransaction,
} from "@/database/database-gateway";
import type { RequestIdentity } from "@/database/request-identity";
import type { ActivityService } from "@/modules/activity/services/activity.service";
import type { ActorsService } from "@/modules/connections/services/actors.service";
import type { Actor } from "@/modules/connections/types/actor.types";
import { toFact } from "@/modules/facts/helpers/to-fact";
import type { Fact } from "@/modules/facts/types/facts.types";
import type { ProjectsService } from "@/modules/projects/services/projects.service";
import type { Project } from "@/modules/projects/types/projects.types";
import type { SpacesService } from "@/modules/spaces/services/spaces.service";

import {
  arrangeFacts,
  MAXIMUM_FACTS_PER_HEADING,
} from "../domain/summary-sections";
import type { SummariesRepository } from "../repository/summaries.repository";
import type {
  OverviewOutcome,
  ProjectSummary,
  SummaryOutcome,
} from "../types/summaries.types";

export class SummariesService {
  constructor(
    private readonly gateway: DatabaseGateway,
    private readonly repository: SummariesRepository,
    private readonly projectsService: ProjectsService,
    private readonly spacesService: SpacesService,
    private readonly actorsService: ActorsService,
    private readonly activityService: ActivityService,
  ) {}

  /** A project's summary, for an assistant that asks. */
  async readSummary(
    identity: RequestIdentity,
    request: {
      project: string;
      space?: string | undefined;
    },
  ): Promise<SummaryOutcome> {
    return this.gateway.runAs(
      identity,
      async (transaction) => {
        const actor = await this.actorsService.loadActor(
          transaction,
          identity,
        );
        const resolution =
          await this.projectsService.resolveProject(
            transaction,
            { ...request, purpose: "read" },
          );
        if (resolution.status !== "found") {
          await this.activityService.recordActivity(
            transaction,
            actor,
            { action: "read", outcome: "needs_choice" },
          );
          return resolution;
        }

        const { project, isNearMatch } = resolution;
        const summary = await this.buildSummary(
          transaction,
          actor,
          project,
        );
        await this.recordReading(
          transaction,
          actor,
          summary,
        );
        return { status: "found", isNearMatch, summary };
      },
    );
  }

  /** The same summary on the website. It isn't recorded. */
  async readSummaryForPerson(
    personId: string,
    projectId: string,
  ): Promise<ProjectSummary> {
    const identity = { kind: "person", personId } as const;
    return this.gateway.runAs(
      identity,
      async (transaction) =>
        this.buildSummary(
          transaction,
          await this.actorsService.loadActor(
            transaction,
            identity,
          ),
          await this.projectsService.requireProject(
            transaction,
            projectId,
          ),
        ),
    );
  }

  /** The spaces and projects that a connection can open. */
  async readOverview(
    identity: RequestIdentity,
    request: { space?: string | undefined },
  ): Promise<OverviewOutcome> {
    return this.gateway.runAs(
      identity,
      async (transaction) => {
        const actor = await this.actorsService.loadActor(
          transaction,
          identity,
        );
        const openSpaces =
          await this.spacesService.listOpenSpaces(
            transaction,
          );
        const resolution =
          request.space || openSpaces.length === 1
            ? await this.spacesService.resolveSpace(
                transaction,
                { space: request.space, purpose: "read" },
              )
            : null;
        await this.activityService.recordActivity(
          transaction,
          actor,
          {
            action: "read",
            outcome:
              resolution?.status === "needs_choice"
                ? "needs_choice"
                : "ok",
            spaceId:
              resolution?.status === "found"
                ? resolution.space.id
                : null,
          },
        );
        if (resolution?.status === "needs_choice") {
          return resolution;
        }

        const space = resolution?.space;
        const { facts, totalCount } = space
          ? await this.listCurrentFacts(
              transaction,
              actor,
              space.id,
              null,
            )
          : { facts: [], totalCount: 0 };
        return {
          status: "found",
          overview: {
            spaces: space ? [space] : openSpaces,
            projects:
              await this.projectsService.listOpenProjects(
                transaction,
                space?.id,
              ),
            factsAboutPerson: arrangeFacts(facts).flatMap(
              (section) => section.facts,
            ),
            factsAboutPersonCount: totalCount,
            asOf: new Date().toISOString(),
            timeZone: actor.timeZone,
          },
        };
      },
    );
  }

  private async buildSummary(
    transaction: DatabaseTransaction,
    actor: Actor,
    project: Project,
  ): Promise<ProjectSummary> {
    const { facts, totalCount } =
      await this.listCurrentFacts(
        transaction,
        actor,
        project.spaceId,
        project.id,
      );
    return {
      project,
      sections: arrangeFacts(facts),
      totalCount,
      asOf: new Date().toISOString(),
      timeZone: actor.timeZone,
    };
  }

  private async listCurrentFacts(
    transaction: DatabaseTransaction,
    actor: Actor,
    spaceId: string,
    projectId: string | null,
  ): Promise<{ facts: Fact[]; totalCount: number }> {
    const rows = await this.repository.listFactsForSummary(
      transaction,
      { spaceId, projectId, personId: actor.personId },
      MAXIMUM_FACTS_PER_HEADING,
    );
    return {
      facts: rows.map((row) => toFact(row)),
      totalCount: rows[0]?.totalCount ?? 0,
    };
  }

  private async recordReading(
    transaction: DatabaseTransaction,
    actor: Actor,
    summary: ProjectSummary,
  ): Promise<void> {
    await this.activityService.recordActivity(
      transaction,
      actor,
      {
        action: "read",
        outcome: "ok",
        spaceId: summary.project.spaceId,
        projectId: summary.project.id,
        itemCount: summary.sections.reduce(
          (count, section) => count + section.facts.length,
          0,
        ),
      },
    );
  }
}
