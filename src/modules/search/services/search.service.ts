import type { NeedsChoice } from "@/common/choices";
import { findSearchTerms } from "@/common/text/split-into-words";
import { limits } from "@/configuration/limits";
import type {
  DatabaseGateway,
  DatabaseTransaction,
} from "@/database/database-gateway";
import type { RequestIdentity } from "@/database/request-identity";
import type { ActivityService } from "@/modules/activity/services/activity.service";
import type { ActorsService } from "@/modules/connections/services/actors.service";
import type { FactsService } from "@/modules/facts/services/facts.service";
import type { FactFilters } from "@/modules/facts/types/fact-filters.types";
import type { Fact } from "@/modules/facts/types/facts.types";
import type { ProjectsService } from "@/modules/projects/services/projects.service";
import type { Project } from "@/modules/projects/types/projects.types";
import type { SpacesService } from "@/modules/spaces/services/spaces.service";

import type {
  SearchOutcome,
  SearchRequest,
} from "../types/search.types";

interface SearchPlace {
  status: "found";
  name: string;
  isNearMatch: boolean;
  spaceId: string;
  projectId?: string;
}

/** Search for assistants, inside one space or project. */
export class SearchService {
  constructor(
    private readonly gateway: DatabaseGateway,
    private readonly factsService: FactsService,
    private readonly projectsService: ProjectsService,
    private readonly spacesService: SpacesService,
    private readonly actorsService: ActorsService,
    private readonly activityService: ActivityService,
  ) {}

  async searchFacts(
    identity: RequestIdentity,
    request: SearchRequest,
  ): Promise<SearchOutcome> {
    return this.gateway.runAs(
      identity,
      async (transaction) => {
        const actor = await this.actorsService.loadActor(
          transaction,
          identity,
        );
        const place = await this.findPlace(
          transaction,
          request,
        );
        if (place.status !== "found") {
          await this.activityService.recordActivity(
            transaction,
            actor,
            {
              action: "searched",
              outcome: "needs_choice",
            },
          );
          return place;
        }

        const searchTerms = findSearchTerms(
          request.queries,
        );
        const isWholeList = searchTerms.length === 0;
        const filters: FactFilters = {
          spaceId: place.spaceId,
          projectId: place.projectId,
          state: request.isHistoryIncluded
            ? "all"
            : "current",
        };
        const page = await this.factsService.findFacts(
          transaction,
          { ...filters, searchTerms },
          {
            offset: request.offset,
            pageSize: isWholeList
              ? limits.factsPerPage
              : limits.searchResults,
          },
        );
        await this.activityService.recordActivity(
          transaction,
          actor,
          {
            action: "searched",
            outcome: "ok",
            spaceId: place.spaceId,
            projectId: place.projectId ?? null,
            itemCount: page.facts.length,
          },
        );
        return {
          ...page,
          status: "found",
          placeName: place.name,
          isNearMatch: place.isNearMatch,
          isWholeList,
          projectNames: await this.readProjectNames(
            transaction,
            place,
            page.facts,
          ),
          currentFactCount:
            page.totalCount > 0
              ? page.totalCount
              : await this.countCurrentFacts(
                  transaction,
                  filters,
                ),
          timeZone: actor.timeZone,
        };
      },
    );
  }

  private async findPlace(
    transaction: DatabaseTransaction,
    { project, space }: SearchRequest,
  ): Promise<SearchPlace | NeedsChoice> {
    if (project) {
      const resolution =
        await this.projectsService.resolveProject(
          transaction,
          { project, space, purpose: "read" },
        );
      return resolution.status === "found"
        ? {
            status: "found",
            name: `the project ${describeName(resolution.project)}`,
            isNearMatch: resolution.isNearMatch,
            spaceId: resolution.project.spaceId,
            projectId: resolution.project.id,
          }
        : resolution;
    }
    const resolution =
      await this.spacesService.resolveSpace(transaction, {
        space,
        purpose: "read",
      });
    return resolution.status === "found"
      ? {
          status: "found",
          name: `the space ${resolution.space.name}`,
          isNearMatch: false,
          spaceId: resolution.space.id,
        }
      : resolution;
  }

  /** In a space, every result names its project. */
  private async readProjectNames(
    transaction: DatabaseTransaction,
    place: SearchPlace,
    facts: Fact[],
  ): Promise<Record<string, string>> {
    if (place.projectId) return {};
    const projects = await this.projectsService.listByIds(
      transaction,
      facts.flatMap((fact) => fact.projectId ?? []),
    );
    return Object.fromEntries(
      projects.map((project) => [
        project.id,
        describeName(project),
      ]),
    );
  }

  private async countCurrentFacts(
    transaction: DatabaseTransaction,
    filters: FactFilters,
  ): Promise<number> {
    const page = await this.factsService.findFacts(
      transaction,
      { ...filters, state: "current" },
      { offset: 0, pageSize: 1 },
    );
    return page.totalCount;
  }
}

function describeName(project: Project): string {
  return project.archivedAt
    ? `${project.name}, archived`
    : project.name;
}
