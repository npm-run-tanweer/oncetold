import type { Pool } from "pg";

import type { AuthenticationModule } from "@/modules/authentication/authentication.module";
import type { FactsModule } from "@/modules/facts/facts.module";
import type { ProjectsModule } from "@/modules/projects/projects.module";
import type { SpacesModule } from "@/modules/spaces/spaces.module";

import { AccountsController } from "./controllers/accounts.controller";
import { AccountsRepository } from "./repository/accounts.repository";
import { createAccountsRoutes } from "./routes/accounts.routes";
import { AccountsService } from "./services/accounts.service";

export function createAccountsModule({
  signInPool,
  authentication,
  facts,
  projects,
  spaces,
}: {
  signInPool: Pool;
  authentication: AuthenticationModule;
  facts: FactsModule;
  projects: ProjectsModule;
  spaces: SpacesModule;
}) {
  const accountsService = new AccountsService(
    new AccountsRepository(signInPool),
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
