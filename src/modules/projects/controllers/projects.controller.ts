import {
  type PersonContext,
  readParameter,
  readPersonId,
} from "@/server/http/application-context";
import { readBody } from "@/server/http/read-request";

import {
  newProjectSchema,
  projectArchivingSchema,
  projectDetailsSchema,
  projectSpaceSchema,
} from "../schemas/projects.schemas";
import type { ProjectsService } from "../services/projects.service";

export class ProjectsController {
  constructor(
    private readonly projectsService: ProjectsService,
  ) {}

  readonly list = async (context: PersonContext) =>
    context.json(
      await this.projectsService.listProjects(
        readPersonId(context),
      ),
    );

  readonly read = async (context: PersonContext) =>
    context.json(
      await this.projectsService.getProject(
        readPersonId(context),
        readParameter(context, "projectId"),
      ),
    );

  readonly create = async (context: PersonContext) => {
    const { spaceId, isSimilarAllowed, ...newProject } =
      await readBody(context, newProjectSchema);
    const creation =
      await this.projectsService.createProject(
        readPersonId(context),
        spaceId,
        newProject,
        isSimilarAllowed,
      );
    return context.json(
      creation,
      creation.status === "created" ? 201 : 200,
    );
  };

  readonly update = async (context: PersonContext) =>
    context.json(
      await this.projectsService.updateProject(
        readPersonId(context),
        readParameter(context, "projectId"),
        await readBody(context, projectDetailsSchema),
      ),
    );

  readonly setArchived = async (context: PersonContext) => {
    const { isArchived } = await readBody(
      context,
      projectArchivingSchema,
    );
    await this.projectsService.setArchived(
      readPersonId(context),
      readParameter(context, "projectId"),
      isArchived,
    );
    return context.body(null, 204);
  };

  readonly move = async (context: PersonContext) => {
    const { spaceId } = await readBody(
      context,
      projectSpaceSchema,
    );
    return context.json(
      await this.projectsService.moveProject(
        readPersonId(context),
        readParameter(context, "projectId"),
        spaceId,
      ),
    );
  };

  readonly remove = async (context: PersonContext) => {
    await this.projectsService.deleteProject(
      readPersonId(context),
      readParameter(context, "projectId"),
    );
    return context.body(null, 204);
  };
}
