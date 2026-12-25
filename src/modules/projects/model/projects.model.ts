export interface ProjectRow {
  id: string;
  spaceId: string;
  description: string;
  createdAt: Date;
  archivedAt: Date | null;
  mergedInto: string | null;
}
