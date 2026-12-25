import type { DatabaseGateway } from "@/database/database-gateway";
import type { SecretsModule } from "@/modules/secrets/secrets.module";
import type { SpacesModule } from "@/modules/spaces/spaces.module";

import { ProjectsController } from "./controllers/projects.controller";
import { ProjectsRepository } from "./repository/projects.repository";
import { createProjectsRoutes } from "./routes/projects.routes";
import { ProjectsService } from "./services/projects.service";

export function createProjectsModule({
  gateway,
  secrets,
  spaces,
}: {
  gateway: DatabaseGateway;
  secrets: SecretsModule;
  spaces: SpacesModule;
}) {
  const projectsService = new ProjectsService(
    gateway,
    new ProjectsRepository(),
    spaces.spacesService,
    secrets.secretDetectionService,
  );
  return {
    projectsService,
    routes: createProjectsRoutes(
      new ProjectsController(projectsService),
    ),
  };
}

export type ProjectsModule = ReturnType<
  typeof createProjectsModule
>;
