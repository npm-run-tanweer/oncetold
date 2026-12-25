import type { Db } from "mongodb";

import type { Environment } from "@/configuration/environment";
import type { AuthenticationModule } from "@/modules/authentication/authentication.module";
import type { ConnectionsModule } from "@/modules/connections/connections.module";
import type { SpacesModule } from "@/modules/spaces/spaces.module";

import { ApprovalsController } from "./controllers/approvals.controller";
import { ApplicationsRepository } from "./repository/applications.repository";
import { createApprovalsRoutes } from "./routes/approvals.routes";
import { ApprovalsService } from "./services/approvals.service";

export function createApprovalsModule({
  environment,
  database,
  authentication,
  connections,
  spaces,
}: {
  environment: Environment;
  database: Db;
  authentication: AuthenticationModule;
  connections: ConnectionsModule;
  spaces: SpacesModule;
}) {
  const approvalsService = new ApprovalsService(
    authentication.authentication,
    environment.authenticationSecret,
    authentication.approvalContext,
    new ApplicationsRepository(database),
    connections.connectionsService,
    spaces.spacesService,
  );
  return {
    routes: createApprovalsRoutes(
      new ApprovalsController(approvalsService),
    ),
  };
}
