import type { Db } from "mongodb";

import type { AuthenticationModule } from "@/modules/authentication/authentication.module";
import type { FactsModule } from "@/modules/facts/facts.module";
import type { ProjectsModule } from "@/modules/projects/projects.module";
import type { SpacesModule } from "@/modules/spaces/spaces.module";

import { AccountsController } from "./controllers/accounts.controller";
import { AccountsRepository } from "./repository/accounts.repository";
import { createAccountsRoutes } from "./routes/accounts.routes";
import { AccountsService } from "./services/accounts.service";

export function createAccountsModule({
  database,
  authentication,
  facts,
  projects,
  spaces,
}: {
  database: Db;
  authentication: AuthenticationModule;
  facts: FactsModule;
  projects: ProjectsModule;
  spaces: SpacesModule;
}) {
  const accountsService = new AccountsService(
    new AccountsRepository(database),
    authentication.sessionsService,
    spaces.spacesService,
    projects.projectsService,
    facts.factsService,
  );
  return {
    routes: createAccountsRoutes(
      new AccountsController(accountsService),
    ),
  };
}
