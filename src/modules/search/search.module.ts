import type { DatabaseGateway } from "@/database/database-gateway";
import type { ActivityModule } from "@/modules/activity/activity.module";
import type { ConnectionsModule } from "@/modules/connections/connections.module";
import type { FactsModule } from "@/modules/facts/facts.module";
import type { ProjectsModule } from "@/modules/projects/projects.module";
import type { SpacesModule } from "@/modules/spaces/spaces.module";

import { SearchService } from "./services/search.service";

export function createSearchModule({
  gateway,
  activity,
  connections,
  facts,
  projects,
  spaces,
}: {
  gateway: DatabaseGateway;
  activity: ActivityModule;
  connections: ConnectionsModule;
  facts: FactsModule;
  projects: ProjectsModule;
  spaces: SpacesModule;
}) {
  const searchService = new SearchService(
    gateway,
    facts.factsService,
    projects.projectsService,
    spaces.spacesService,
    connections.actorsService,
    activity.activityService,
  );
  return { searchService };
}

export type SearchModule = ReturnType<
  typeof createSearchModule
>;
