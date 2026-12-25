import type { Db } from "mongodb";

import type { DatabaseGateway } from "@/database/database-gateway";
import { createActivityModule } from "@/modules/activity/activity.module";
import { createConnectionsModule } from "@/modules/connections/connections.module";
import { createFactsModule } from "@/modules/facts/facts.module";
import { createProjectsModule } from "@/modules/projects/projects.module";
import { createSearchModule } from "@/modules/search/search.module";
import { createSecretsModule } from "@/modules/secrets/secrets.module";
import { createSpacesModule } from "@/modules/spaces/spaces.module";
import { createSummariesModule } from "@/modules/summaries/summaries.module";

/** Builds every module once, in the order of their needs. */
export function createModules({
  gateway,
  database,
}: {
  gateway: DatabaseGateway;
  database: Db;
}) {
  const secrets = createSecretsModule();
  const spaces = createSpacesModule({ gateway, secrets });
  const projects = createProjectsModule({
    gateway,
    secrets,
    spaces,
  });
  const connections = createConnectionsModule({
    gateway,
    database,
    secrets,
  });
  const activity = createActivityModule({
    gateway,
    connections,
  });
  const facts = createFactsModule({
    gateway,
    activity,
    connections,
    projects,
    secrets,
    spaces,
  });
  const summaries = createSummariesModule({
    gateway,
    activity,
    connections,
    projects,
    spaces,
  });
  const search = createSearchModule({
    gateway,
    activity,
    connections,
    facts,
    projects,
    spaces,
  });
  return {
    secrets,
    spaces,
    projects,
    connections,
    activity,
    facts,
    summaries,
    search,
  };
}

export type Modules = ReturnType<typeof createModules>;
