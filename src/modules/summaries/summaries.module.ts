import type { DatabaseGateway } from "@/database/database-gateway";
import type { ActivityModule } from "@/modules/activity/activity.module";
import type { ConnectionsModule } from "@/modules/connections/connections.module";
import type { ProjectsModule } from "@/modules/projects/projects.module";
import type { SpacesModule } from "@/modules/spaces/spaces.module";

import { SummariesController } from "./controllers/summaries.controller";
import { SummariesRepository } from "./repository/summaries.repository";
import { createSummariesRoutes } from "./routes/summaries.routes";
import { SummariesService } from "./services/summaries.service";

export function createSummariesModule({
  gateway,
  activity,
  connections,
  projects,
  spaces,
}: {
  gateway: DatabaseGateway;
  activity: ActivityModule;
  connections: ConnectionsModule;
  projects: ProjectsModule;
  spaces: SpacesModule;
}) {
  const summariesService = new SummariesService(
    gateway,
    new SummariesRepository(),
    projects.projectsService,
    spaces.spacesService,
    connections.actorsService,
    activity.activityService,
  );
  return {
    summariesService,
    routes: createSummariesRoutes(
      new SummariesController(summariesService),
    ),
  };
}

export type SummariesModule = ReturnType<
  typeof createSummariesModule
>;
