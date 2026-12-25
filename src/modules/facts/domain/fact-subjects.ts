import { limits } from "@/configuration/limits";

import type { FactRow } from "../model/facts.model";
import type { FactSubject } from "../types/fact-subject.types";

export function readSubject(row: FactRow): FactSubject {
  return {
    spaceId: row.spaceId,
    projectId: row.projectId,
    aboutPerson: row.aboutPerson,
  };
}

export function belongsToSubject(
  row: FactRow,
  subject: FactSubject,
): boolean {
  return (
    row.spaceId === subject.spaceId &&
    row.projectId === subject.projectId &&
    row.aboutPerson === subject.aboutPerson
  );
}

/** Pinned facts have to fit into every summary. */
export function readPinLimit(subject: FactSubject): number {
  return subject.projectId === null
    ? limits.pinnedFactsAboutPersonPerSpace
    : limits.pinnedFactsPerProject;
}
