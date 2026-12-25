import type { DatabaseGateway } from "@/database/database-gateway";
import type { ConnectionsModule } from "@/modules/connections/connections.module";

import { ActivityController } from "./controllers/activity.controller";
import { ActivityRepository } from "./repository/activity.repository";
import { createActivityRoutes } from "./routes/activity.routes";
import { ActivityService } from "./services/activity.service";

export function createActivityModule({
  gateway,
  connections,
}: {
  gateway: DatabaseGateway;
  connections: ConnectionsModule;
}) {
  const activityService = new ActivityService(
    gateway,
    new ActivityRepository(),
    connections.actorsService,
  );
  return {
    activityService,
    routes: createActivityRoutes(
      new ActivityController(activityService),
    ),
  };
}

export type ActivityModule = ReturnType<
  typeof createActivityModule
>;
