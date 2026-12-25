import { ApplicationError } from "@/common/application-error";
import { readCheckedText } from "@/common/checked-text";
import type { NeedsChoice } from "@/common/choices";
import {
  insertWithNewIdentifier,
  isIdentifier,
} from "@/common/identifiers";
import { createNameKey } from "@/common/text/comparison-keys";
import { limits } from "@/configuration/limits";
import type {
  DatabaseGateway,
  DatabaseTransaction,
} from "@/database/database-gateway";
import type { SecretDetectionService } from "@/modules/secrets/services/secret-detection.service";
import type { SpacesService } from "@/modules/spaces/services/spaces.service";

import {
  findOnlyCloseProjectId,
  listCloseProjectIds,
} from "../domain/name-matching";
import type {
  ProjectDetailsRow,
  ProjectsRepository,
} from "../repository/projects.repository";
import type {
  NewProject,
  Project,
  ProjectCreation,
  ProjectResolution,
} from "../types/projects.types";

const LONGEST_CHOICE_LIST = 20;

export class ProjectsService {
  constructor(
    private readonly gateway: DatabaseGateway,
    private readonly repository: ProjectsRepository,
    private readonly spacesService: SpacesService,
    private readonly secretDetection: SecretDetectionService,
  ) {}

  async listProjects(personId: string): Promise<Project[]> {
    return this.gateway.runAs(
      { kind: "person", personId },
      async (transaction) => {
        const rows = await this.repository.list(
          transaction,
          {},
        );
        return rows.map((row) => toProject(row));
      },
    );
  }

  async getProject(
    personId: string,
    projectId: string,
  ): Promise<Project> {
    return this.gateway.runAs(
      { kind: "person", personId },
      async (transaction) => {
        // The address of a merged project still works.
        const currentId =
          await this.repository.findCurrentId(
            transaction,
            projectId,
          );
        return this.requireProject(
          transaction,
          currentId ?? projectId,
        );
      },
    );
  }

  async createProject(
    personId: string,
    spaceId: string,
    newProject: NewProject,
    isSimilarAllowed: boolean,
  ): Promise<ProjectCreation> {
    return this.gateway.runAs(
      { kind: "person", personId },
      (transaction) =>
        this.createProjectWithin(transaction, {
          spaceId,
          newProject,
          isSimilarAllowed,
        }),
    );
  }

  /** Creates a project unless it, or a twin, is there. */
  async createProjectWithin(
    transaction: DatabaseTransaction,
    {
      spaceId,
      newProject,
      isSimilarAllowed,
    }: {
      spaceId: string;
      newProject: NewProject;
      isSimilarAllowed: boolean;
    },
  ): Promise<ProjectCreation> {
    const { names, description } =
      await this.readNewProject(newProject);
    await this.spacesService.requireSpace(
      transaction,
      spaceId,
    );
    await this.spacesService.lockSpaces(transaction, [
      spaceId,
    ]);

    const nameKey = createNameKey(names[0] ?? "");
    const [sameName] = await this.repository.listIdsByName(
      transaction,
      [nameKey],
      spaceId,
    );
    if (sameName) {
      return {
        status: "already_exists",
        project: await this.requireProject(
          transaction,
          sameName.projectId,
        ),
      };
    }

    if (!isSimilarAllowed) {
      const similarProjects = await this.listByIds(
        transaction,
        listCloseProjectIds(
          nameKey,
          await this.repository.listSimilarNames(
            transaction,
            nameKey,
            { spaceId, isArchiveIncluded: true },
          ),
          limits.similarityOfProjectWhenCreating,
        ),
      );
      if (similarProjects.length > 0) {
        return {
          status: "similar_exists",
          similarProjects,
        };
      }
    }

    await this.refuseFullSpace(transaction, spaceId);
    await this.refuseTakenNames(
      transaction,
      spaceId,
      names,
    );
    const projectId = await insertWithNewIdentifier(
      "project",
      (id) =>
        this.repository.insert(transaction, {
          id,
          spaceId,
          description,
        }),
    );
    await this.repository.insertNames(
      transaction,
      { id: projectId, spaceId },
      names,
    );
    return {
      status: "created",
      project: await this.requireProject(
        transaction,
        projectId,
      ),
    };
  }

  async updateProject(
    personId: string,
    projectId: string,
    changes: NewProject,
  ): Promise<Project> {
    return this.gateway.runAs(
      { kind: "person", personId },
      async (transaction) => {
        const project = await this.lockProject(
          transaction,
          projectId,
        );
        const { names, description } =
          await this.readNewProject(
            changes,
            project.nicknames.length,
          );
        await this.refuseTakenNames(
          transaction,
          project.spaceId,
          names,
          projectId,
        );
        await this.repository.replaceNames(
          transaction,
          project,
          names,
        );
        await this.repository.setDescription(
          transaction,
          projectId,
          description,
        );
        return this.requireProject(transaction, projectId);
      },
    );
  }

  async setArchived(
    personId: string,
    projectId: string,
    isArchived: boolean,
  ): Promise<void> {
    await this.gateway.runAs(
      { kind: "person", personId },
      async (transaction) => {
        const changedCount =
          await this.repository.setArchived(
            transaction,
            projectId,
            isArchived,
          );
        if (changedCount === 0) {
          throw createProjectNotFoundError();
        }
      },
    );
  }

  async deleteProject(
    personId: string,
    projectId: string,
  ): Promise<void> {
    await this.gateway.runAs(
      { kind: "person", personId },
      async (transaction) => {
        await this.lockProject(transaction, projectId);
        await this.repository.remove(
          transaction,
          projectId,
        );
      },
    );
  }

  /** Takes the names, the facts and the history along. */
  async moveProject(
    personId: string,
    projectId: string,
    spaceId: string,
  ): Promise<Project> {
    return this.gateway.runAs(
      { kind: "person", personId },
      async (transaction) => {
        const project = await this.lockProject(
          transaction,
          projectId,
          [spaceId],
        );
        if (project.spaceId === spaceId) return project;
        await this.spacesService.requireSpace(
          transaction,
          spaceId,
        );

        await this.refuseFullSpace(transaction, spaceId);
        await this.refuseTakenNames(transaction, spaceId, [
          project.name,
          ...project.nicknames,
        ]);
        await this.repository.moveToSpace(
          transaction,
          projectId,
          spaceId,
        );
        return this.requireProject(transaction, projectId);
      },
    );
  }

  /** The names of one project become nicknames of the other. */
  async turnIntoMergedProject(
    transaction: DatabaseTransaction,
    projectId: string,
    remainingProjectId: string,
  ): Promise<void> {
    await this.repository.turnIntoMerged(
      transaction,
      projectId,
      remainingProjectId,
    );
  }

  /**
   * Finds the project a request means. Only reading may
   * rely on a name that is close. Saving asks instead.
   */
  async resolveProject(
    transaction: DatabaseTransaction,
    {
      project,
      space,
      purpose,
    }: {
      project: string;
      space?: string | undefined;
      purpose: "read" | "save";
    },
  ): Promise<ProjectResolution> {
    if (isIdentifier("project", project.trim())) {
      return this.resolveProjectId(
        transaction,
        project.trim(),
      );
    }

    let spaceId: string | undefined;
    if (space) {
      const resolution =
        await this.spacesService.resolveSpace(transaction, {
          space,
          purpose,
        });
      if (resolution.status !== "found") return resolution;
      spaceId = resolution.space.id;
    }

    const nameKey = createNameKey(project);
    const sameNames = await this.repository.listIdsByName(
      transaction,
      [nameKey],
      spaceId,
    );
    if (sameNames.length > 0) {
      const matches = await this.listByIds(
        transaction,
        sameNames.map((name) => name.projectId),
      );
      const [onlyMatch, ...otherMatches] = matches;
      return onlyMatch && otherMatches.length === 0
        ? {
            status: "found",
            project: onlyMatch,
            isNearMatch: false,
          }
        : askForProject(
            `More than one project is called "${project.trim()}". Which one is meant?`,
            matches,
          );
    }

    const similarNames =
      await this.repository.listSimilarNames(
        transaction,
        nameKey,
        { spaceId },
      );
    const closeProjectId =
      purpose === "read"
        ? findOnlyCloseProjectId(nameKey, similarNames)
        : null;
    if (closeProjectId) {
      return {
        status: "found",
        project: await this.requireProject(
          transaction,
          closeProjectId,
        ),
        isNearMatch: true,
      };
    }

    const similarProjects = await this.listByIds(
      transaction,
      similarNames.map((name) => name.projectId),
    );
    return askForProject(
      similarProjects.length > 0
        ? `No project is called "${project.trim()}".`
        : `No project is called "${project.trim()}". There are no projects in use.`,
      similarProjects,
    );
  }

  /** For a request that has to name a project. */
  async askWhichProject(
    transaction: DatabaseTransaction,
    space?: string,
  ): Promise<NeedsChoice> {
    const resolution = space
      ? await this.spacesService.resolveSpace(transaction, {
          space,
          purpose: "read",
        })
      : null;
    if (resolution?.status === "needs_choice") {
      return resolution;
    }
    const projects = await this.listOpenProjects(
      transaction,
      resolution?.space.id,
    );
    return askForProject(
      `${projects.length > 0 ? "Which project is meant?" : "There is no project for it yet."} Facts without a project have to be about the person.`,
      projects,
    );
  }

  /** The projects that a connection can open. */
  async listOpenProjects(
    transaction: DatabaseTransaction,
    spaceId?: string,
  ): Promise<Project[]> {
    const rows = await this.repository.list(transaction, {
      spaceId,
      isArchived: false,
    });
    return rows.map((row) => toProject(row));
  }

  async requireProject(
    transaction: DatabaseTransaction,
    projectId: string,
  ): Promise<Project> {
    const [project] = await this.listByIds(transaction, [
      projectId,
    ]);
    if (!project) throw createProjectNotFoundError();
    return project;
  }

  /**
   * Waits for other changes to the project's space, then
   * reads the project again, because it may have changed.
   */
  async lockProject(
    transaction: DatabaseTransaction,
    projectId: string,
    otherSpaceIds: string[] = [],
  ): Promise<Project> {
    const project = await this.requireProject(
      transaction,
      projectId,
    );
    await this.spacesService.lockSpaces(transaction, [
      project.spaceId,
      ...otherSpaceIds,
    ]);
    const lockedProject = await this.requireProject(
      transaction,
      projectId,
    );
    if (lockedProject.spaceId !== project.spaceId) {
      throw new ApplicationError(
        "conflict",
        "This project was moved at the same moment. Please try again.",
      );
    }
    return lockedProject;
  }

  private async resolveProjectId(
    transaction: DatabaseTransaction,
    projectId: string,
  ): Promise<ProjectResolution> {
    const currentId = await this.repository.findCurrentId(
      transaction,
      projectId,
    );
    if (currentId) {
      return {
        status: "found",
        project: await this.requireProject(
          transaction,
          currentId,
        ),
        isNearMatch: false,
      };
    }
    return askForProject(
      `No open project has the id ${projectId}.`,
      await this.listOpenProjects(transaction),
    );
  }

  /** Keeps the order of the ids. */
  async listByIds(
    transaction: DatabaseTransaction,
    projectIds: string[],
  ): Promise<Project[]> {
    if (projectIds.length === 0) return [];
    const rows = await this.repository.list(transaction, {
      ids: projectIds,
    });
    const projects = new Map(
      rows.map((row) => [row.id, toProject(row)]),
    );
    return [...new Set(projectIds)].flatMap(
      (projectId) => projects.get(projectId) ?? [],
    );
  }

  private async readNewProject(
    newProject: NewProject,
    currentNicknameCount = 0,
  ): Promise<{ names: string[]; description: string }> {
    const name = await readCheckedText(
      newProject.name,
      this.secretDetection,
      {
        subject: "The name of a project",
        maximumCharacters: limits.projectNameCharacters,
      },
    );
    const nicknames = await Promise.all(
      newProject.nicknames.map((nickname) =>
        readCheckedText(nickname, this.secretDetection, {
          subject: "A nickname",
          maximumCharacters: limits.projectNameCharacters,
        }),
      ),
    );
    const description = await readCheckedText(
      newProject.description,
      this.secretDetection,
      {
        subject: "The description",
        maximumCharacters:
          limits.projectDescriptionCharacters,
        isOptional: true,
      },
    );
    const names = removeRepeatedNames([name, ...nicknames]);
    // A merged project may already have more than the limit.
    const nicknameLimit = Math.max(
      limits.nicknamesPerProject,
      currentNicknameCount,
    );
    if (names.length - 1 > nicknameLimit) {
      throw new ApplicationError(
        "invalid_request",
        `A project can have up to ${limits.nicknamesPerProject} nicknames.`,
      );
    }
    return { names, description };
  }

  private async refuseFullSpace(
    transaction: DatabaseTransaction,
    spaceId: string,
  ): Promise<void> {
    const projectCount = await this.repository.countInSpace(
      transaction,
      spaceId,
    );
    if (projectCount >= limits.projectsPerSpace) {
      throw new ApplicationError(
        "conflict",
        `This space is full. It can hold ${limits.projectsPerSpace} projects.`,
      );
    }
  }

  private async refuseTakenNames(
    transaction: DatabaseTransaction,
    spaceId: string,
    names: string[],
    ownProjectId?: string,
  ): Promise<void> {
    const takenNames = await this.repository.listIdsByName(
      transaction,
      names.map((name) => createNameKey(name)),
      spaceId,
    );
    const takenName = takenNames.find(
      ({ projectId }) => projectId !== ownProjectId,
    );
    if (!takenName) return;

    const otherProject = await this.requireProject(
      transaction,
      takenName.projectId,
    );
    const label = names.find(
      (name) => createNameKey(name) === takenName.nameKey,
    );
    throw new ApplicationError(
      "conflict",
      `“${label}” is already a name of the project “${otherProject.name}” in this space. Rename one of them first.`,
      { projectId: otherProject.id },
    );
  }
}

function removeRepeatedNames(names: string[]): string[] {
  const namesByKey = new Map<string, string>();
  for (const name of names) {
    const key = createNameKey(name);
    if (!namesByKey.has(key)) namesByKey.set(key, name);
  }
  return [...namesByKey.values()];
}

function askForProject(
  question: string,
  projects: Project[],
): NeedsChoice {
  return {
    status: "needs_choice",
    question,
    choices: projects
      .slice(0, LONGEST_CHOICE_LIST)
      .map((project) => ({
        id: project.id,
        name: project.name,
        spaceName: project.spaceName,
        description: project.description,
        isArchived: project.archivedAt !== null,
      })),
  };
}

function toProject(row: ProjectDetailsRow): Project {
  const [name = "", ...nicknames] = row.names;
  return {
    id: row.id,
    spaceId: row.spaceId,
    spaceName: row.spaceName,
    name,
    nicknames,
    description: row.description,
    createdAt: row.createdAt.toISOString(),
    archivedAt: row.archivedAt?.toISOString() ?? null,
    currentFactCount: row.currentFactCount,
    latestFactAt: row.latestFactAt?.toISOString() ?? null,
    sourceLabels: row.sourceLabels,
  };
}

function createProjectNotFoundError(): ApplicationError {
  return new ApplicationError(
    "not_found",
    "This project isn't there any more.",
  );
}
