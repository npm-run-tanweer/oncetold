import type { ActivityTable } from "@/modules/activity/model/activity.model";
import type {
  ConnectionsTable,
  ConnectionSpacesTable,
} from "@/modules/connections/model/connections.model";
import type { FactsTable } from "@/modules/facts/model/facts.model";
import type { LookAlikesTable } from "@/modules/facts/model/look-alikes.model";
import type {
  ProjectNamesTable,
  ProjectsTable,
} from "@/modules/projects/model/projects.model";
import type { SpacesTable } from "@/modules/spaces/model/spaces.model";

/** The tables in the Postgres schema `content`. */
export interface DatabaseSchema {
  activity: ActivityTable;
  connections: ConnectionsTable;
  connectionSpaces: ConnectionSpacesTable;
  facts: FactsTable;
  lookAlikes: LookAlikesTable;
  projectNames: ProjectNamesTable;
  projects: ProjectsTable;
  spaces: SpacesTable;
}
