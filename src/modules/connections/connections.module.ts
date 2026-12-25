import type { Db } from "mongodb";

import type { DatabaseGateway } from "@/database/database-gateway";
import type { SecretsModule } from "@/modules/secrets/secrets.module";

import { ConnectionsController } from "./controllers/connections.controller";
import { ConnectionApprovalsRepository } from "./repository/connection-approvals.repository";
import { ConnectionsRepository } from "./repository/connections.repository";
import { createConnectionsRoutes } from "./routes/connections.routes";
import { ActorsService } from "./services/actors.service";
import { ConnectionsService } from "./services/connections.service";

export function createConnectionsModule({
  gateway,
  database,
  secrets,
}: {
  gateway: DatabaseGateway;
  database: Db;
  secrets: SecretsModule;
}) {
  const repository = new ConnectionsRepository();
  const connectionsService = new ConnectionsService(
    gateway,
    repository,
    new ConnectionApprovalsRepository(database),
    secrets.secretDetectionService,
  );
  return {
    actorsService: new ActorsService(repository),
    connectionsService,
    routes: createConnectionsRoutes(
      new ConnectionsController(connectionsService),
    ),
  };
}

export type ConnectionsModule = ReturnType<
  typeof createConnectionsModule
>;
