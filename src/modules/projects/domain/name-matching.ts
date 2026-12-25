import { limits } from "@/configuration/limits";
import { haveSameNumbers } from "@/common/text/comparison-keys";

interface ScoredName {
  projectId: string;
  nameKey: string;
  score: number;
}

/**
 * The projects whose name or nickname is close enough to
 * the given one, the closest first.
 */
export function listCloseProjectIds(
  nameKey: string,
  scoredNames: ScoredName[],
  minimumScore: number,
): string[] {
  const closeNames = scoredNames.filter(
    (scoredName) =>
      scoredName.score >= minimumScore &&
      haveSameNumbers(nameKey, scoredName.nameKey),
  );
  return [
    ...new Set(closeNames.map((name) => name.projectId)),
  ];
}

/** Only one close project is certain enough to read. */
export function findOnlyCloseProjectId(
  nameKey: string,
  scoredNames: ScoredName[],
): string | null {
  const [onlyId, ...otherIds] = listCloseProjectIds(
    nameKey,
    scoredNames,
    limits.similarityOfProjectWhenReading,
  );
  return onlyId && otherIds.length === 0 ? onlyId : null;
}
