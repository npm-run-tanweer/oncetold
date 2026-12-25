import { ApplicationError } from "@/common/application-error";
import { isTimeZone } from "@/common/format-dates";
import type { SessionsService } from "@/modules/authentication/services/sessions.service";
import type { SignedInPerson } from "@/modules/authentication/types/authentication.types";
import type { FactsService } from "@/modules/facts/services/facts.service";
import type { Fact } from "@/modules/facts/types/facts.types";
import type { ProjectsService } from "@/modules/projects/services/projects.service";
import type { SpacesService } from "@/modules/spaces/services/spaces.service";

import type { AccountsRepository } from "../repository/accounts.repository";
import type {
  Account,
  AccountExport,
} from "../types/accounts.types";

export class AccountsService {
  constructor(
    private readonly repository: AccountsRepository,
    private readonly sessionsService: SessionsService,
    private readonly spacesService: SpacesService,
    private readonly projectsService: ProjectsService,
    private readonly factsService: FactsService,
  ) {}

  describeAccount(person: SignedInPerson): Account {
    const { email, name, timeZone } = person;
    return { email, name, timeZone };
  }

  async setTimeZone(
    personId: string,
    timeZone: string,
  ): Promise<void> {
    if (!isTimeZone(timeZone)) {
      throw new ApplicationError(
        "invalid_request",
        "This time zone isn't known.",
      );
    }
    await this.repository.setTimeZone(personId, timeZone);
  }

  /** Everything the person has stored, with history. */
  async exportAccount(
    person: SignedInPerson,
  ): Promise<AccountExport> {
    this.sessionsService.requireFreshSignIn(person);
    const [spaces, projects, facts] = await Promise.all([
      this.spacesService.listSpaces(person.id),
      this.projectsService.listProjects(person.id),
      this.factsService.listAllFacts(person.id),
    ]);
    const factsByProject = Map.groupBy(
      facts,
      (fact) => fact.projectId,
    );
    return {
      exportedAt: new Date().toISOString(),
      timeZone: person.timeZone ?? "UTC",
      spaces: spaces.map(({ id, name, createdAt }) => ({
        id,
        name,
        createdAt,
        factsAboutPerson: listFacts(
          factsByProject,
          null,
        ).filter((fact) => fact.spaceId === id),
        projects: projects
          .filter((project) => project.spaceId === id)
          .map((project) => ({
            id: project.id,
            name: project.name,
            nicknames: project.nicknames,
            description: project.description,
            createdAt: project.createdAt,
            archivedAt: project.archivedAt,
            facts: listFacts(factsByProject, project.id),
          })),
      })),
    };
  }

  /** Removes the person and everything they own, at once. */
  async deleteAccount(
    person: SignedInPerson,
  ): Promise<void> {
    this.sessionsService.requireFreshSignIn(person);
    await this.repository.remove(person.id, person.email);
  }
}

function listFacts(
  factsByProject: Map<string | null, Fact[]>,
  projectId: string | null,
): Fact[] {
  return factsByProject.get(projectId) ?? [];
}
