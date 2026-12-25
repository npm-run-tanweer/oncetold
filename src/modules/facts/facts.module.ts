import type { DatabaseGateway } from "@/database/database-gateway";
import type { ActivityModule } from "@/modules/activity/activity.module";
import type { ConnectionsModule } from "@/modules/connections/connections.module";
import type { ProjectsModule } from "@/modules/projects/projects.module";
import type { SecretsModule } from "@/modules/secrets/secrets.module";
import type { SpacesModule } from "@/modules/spaces/spaces.module";

import { FactsController } from "./controllers/facts.controller";
import { LookAlikesController } from "./controllers/look-alikes.controller";
import { FactsRepository } from "./repository/facts.repository";
import { LookAlikesRepository } from "./repository/look-alikes.repository";
import {
  createFactsRoutes,
  createLookAlikesRoutes,
  createProjectMergesRoutes,
} from "./routes/facts.routes";
import { FactChangesService } from "./services/fact-changes.service";
import { FactHistoryService } from "./services/fact-history.service";
import { FactMovingService } from "./services/fact-moving.service";
import { FactSavingService } from "./services/fact-saving.service";
import { FactsService } from "./services/facts.service";
import { LookAlikesService } from "./services/look-alikes.service";

export function createFactsModule({
  gateway,
  activity,
  connections,
  projects,
  secrets,
  spaces,
}: {
  gateway: DatabaseGateway;
  activity: ActivityModule;
  connections: ConnectionsModule;
  projects: ProjectsModule;
  secrets: SecretsModule;
  spaces: SpacesModule;
}) {
  const { activityService } = activity;
  const { actorsService } = connections;
  const { projectsService } = projects;
  const { secretDetectionService } = secrets;
  const { spacesService } = spaces;

  const factsRepository = new FactsRepository();
  const factChangesService = new FactChangesService(
    factsRepository,
    spacesService,
  );
  const lookAlikesService = new LookAlikesService(
    gateway,
    new LookAlikesRepository(),
    factsRepository,
    factChangesService,
    actorsService,
  );

  const factsService = new FactsService(
    gateway,
    factsRepository,
    factChangesService,
    spacesService,
    actorsService,
    activityService,
    secretDetectionService,
  );
  const factSavingService = new FactSavingService(
    gateway,
    factsRepository,
    factChangesService,
    lookAlikesService,
    projectsService,
    spacesService,
    actorsService,
    activityService,
    secretDetectionService,
  );
  const factHistoryService = new FactHistoryService(
    gateway,
    factsRepository,
    factChangesService,
  );
  const factMovingService = new FactMovingService(
    gateway,
    factsRepository,
    factChangesService,
    projectsService,
  );
  const factsController = new FactsController(
    factsService,
    factSavingService,
    factHistoryService,
    factMovingService,
  );

  return {
    lookAlikesService,
    factsService,
    factSavingService,
    factHistoryService,
    factMovingService,
    routes: createFactsRoutes(factsController),
    projectMergesRoutes:
      createProjectMergesRoutes(factsController),
    lookAlikesRoutes: createLookAlikesRoutes(
      new LookAlikesController(lookAlikesService),
    ),
  };
}

export type FactsModule = ReturnType<
  typeof createFactsModule
>;
