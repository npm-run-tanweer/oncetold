import type { ConnectionKind } from "../types/connections.types";

export interface ConnectionRow {
  id: string;
  personId: string;
  kind: ConnectionKind;
  label: string;
  clientId: string | null;
  keyHash: Buffer | null;
  createdAt: Date;
  lastUsedAt: Date | null;
}
