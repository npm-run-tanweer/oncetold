import type { DatabaseGateway } from "@/database/database-gateway";
import type { SecretsModule } from "@/modules/secrets/secrets.module";

import { SpacesController } from "./controllers/spaces.controller";
import { SpacesRepository } from "./repository/spaces.repository";
import { createSpacesRoutes } from "./routes/spaces.routes";
import { SpacesService } from "./services/spaces.service";

export function createSpacesModule({
  gateway,
  secrets,
}: {
  gateway: DatabaseGateway;
  secrets: SecretsModule;
}) {
  const spacesService = new SpacesService(
    gateway,
    new SpacesRepository(),
    secrets.secretDetectionService,
  );
  return {
    spacesService,
    routes: createSpacesRoutes(
      new SpacesController(spacesService),
    ),
  };
}

export type SpacesModule = ReturnType<
  typeof createSpacesModule
>;
