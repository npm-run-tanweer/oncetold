import type { Generated, Selectable } from "kysely";

export interface SpacesTable {
  id: string;
  ownerId: string;
  name: string;
  createdAt: Generated<Date>;
}

export type SpaceRow = Selectable<SpacesTable>;
