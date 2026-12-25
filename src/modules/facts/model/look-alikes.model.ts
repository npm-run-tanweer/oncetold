import type { Selectable } from "kysely";

export interface LookAlikesTable {
  newId: string;
  oldId: string;
  keptAt: Date | null;
}

export type LookAlikeRow = Selectable<LookAlikesTable>;
