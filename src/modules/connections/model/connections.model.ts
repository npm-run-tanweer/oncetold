import type { Generated, Selectable } from "kysely";

import type { ConnectionKind } from "../types/connections.types";

export interface ConnectionsTable {
  id: string;
  personId: string;
  kind: ConnectionKind;
  label: string;
  clientId: string | null;
  keyHash: Buffer | null;
  createdAt: Generated<Date>;
  lastUsedAt: Date | null;
}

export interface ConnectionSpacesTable {
  connectionId: string;
  spaceId: string;
  canSave: Generated<boolean>;
}

export type ConnectionRow = Selectable<ConnectionsTable>;
