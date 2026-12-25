import type { DatabaseGateway } from "@/database/database-gateway";

import { ServiceStatusController } from "./controllers/service-status.controller";
import { ServiceStatusRepository } from "./repository/service-status.repository";
import { createServiceStatusRoutes } from "./routes/service-status.routes";
import { ServiceStatusService } from "./services/service-status.service";

export function createServiceStatusModule({
  gateway,
}: {
  gateway: DatabaseGateway;
}) {
  const serviceStatusService = new ServiceStatusService(
    gateway,
    new ServiceStatusRepository(),
  );
  return {
    serviceStatusService,
    routes: createServiceStatusRoutes(
      new ServiceStatusController(serviceStatusService),
    ),
  };
}
