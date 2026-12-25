import { limits } from "@/configuration/limits";
import { explainUnsavedFact } from "@/features/facts/helpers/explain-unsaved-fact";
import type { FactDestination } from "@/features/facts/helpers/save-one-fact";
import { factsRequests } from "@/features/facts/requests/facts.requests";
import {
  type FactKind,
  KINDS_ABOUT_PERSON,
} from "@/modules/facts/types/facts.types";

export interface ImportedLine {
  id: number;
  text: string;
  kind: FactKind;
  isTicked: boolean;
  /** Why it couldn't be saved. */
  problem?: string | undefined;
}

export interface SavedLines {
  savedIds: Set<number>;
  problems: Map<number, string>;
}

/**
 * Saves the lines in small groups, as many as one request
 * takes. After a failed request the rest isn't sent, and
 * every line that is left says why.
 */
export async function saveLines(
  lines: ImportedLine[],
  destination: FactDestination,
  importedFrom: string,
): Promise<SavedLines> {
  const savedIds = new Set<number>();
  const problems = new Map<number, string>();
  const size = limits.factsPerSave;
  try {
    // One after the other keeps the order of the lines.
    for (let at = 0; at < lines.length; at += size) {
      const group = lines.slice(at, at + size);
      const outcome = await factsRequests.save({
        importedFrom,
        ...createRequest(group, destination),
      });
      for (const [index, line] of group.entries()) {
        const problem = explainUnsavedFact(outcome, index);
        if (problem) problems.set(line.id, problem);
        else savedIds.add(line.id);
      }
    }
  } catch (error) {
    for (const { id } of lines) {
      if (savedIds.has(id) || problems.has(id)) continue;
      problems.set(id, (error as Error).message);
    }
  }
  return { savedIds, problems };
}

function createRequest(
  lines: ImportedLine[],
  destination: FactDestination,
) {
  if ("projectId" in destination) {
    return {
      projectId: destination.projectId,
      facts: lines.map(({ text, kind }) => ({
        text,
        kind,
      })),
    };
  }
  return {
    spaceId: destination.aboutPersonInSpaceId,
    facts: lines.map(({ text, kind }) => ({
      text,
      kind: findKindAboutPerson(kind),
      isAboutPerson: true,
    })),
  };
}

/** Facts about the person are only of two kinds. */
export function findKindAboutPerson(
  kind: FactKind,
): FactKind {
  return (
    KINDS_ABOUT_PERSON.find((choice) => choice === kind) ??
    "background"
  );
}
