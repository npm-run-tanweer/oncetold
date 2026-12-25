import type { NeedsChoice } from "@/common/choices";
import { createNameKey } from "@/common/text/comparison-keys";
import { product } from "@/configuration/product";

import type { OpenSpace } from "../types/spaces.types";

/** For the assistant to pass on when it lacks access. */
export const WHERE_TO_CHANGE_ACCESS = `The person can change that on the Connections page of ${product.name}.`;

export const NO_OPEN_SPACE = `No space is open to this assistant. ${WHERE_TO_CHANGE_ACCESS}`;

export type SpaceChoiceResult =
  NeedsChoice | { status: "found"; space: OpenSpace };

interface SpaceChoiceOptions {
  /** A name or an id, when the request names one. */
  space?: string | undefined;
  openSpaces: OpenSpace[];
  purpose: "read" | "save";
}

/**
 * Finds the one space that a request means. It never
 * guesses: with several possible spaces, it asks.
 */
export function chooseSpace({
  space,
  openSpaces,
  purpose,
}: SpaceChoiceOptions): SpaceChoiceResult {
  if (openSpaces.length === 0) {
    return askForSpace(NO_OPEN_SPACE, []);
  }

  if (space) {
    const nameKey = createNameKey(space);
    const match = openSpaces.find(
      (openSpace) =>
        openSpace.id === space.trim() ||
        createNameKey(openSpace.name) === nameKey,
    );
    return match
      ? { status: "found", space: match }
      : askForSpace(
          `No open space is called "${space.trim()}". Which one is meant?`,
          openSpaces,
        );
  }

  const possibleSpaces =
    purpose === "save"
      ? openSpaces.filter(
          (openSpace) => openSpace.isOpenForSaving,
        )
      : openSpaces;
  const [onlySpace, ...otherSpaces] = possibleSpaces;
  return onlySpace && otherSpaces.length === 0
    ? { status: "found", space: onlySpace }
    : askForSpace(
        "Which space is meant? Name a space or a project.",
        possibleSpaces,
      );
}

function askForSpace(
  question: string,
  spaces: OpenSpace[],
): NeedsChoice {
  return {
    status: "needs_choice",
    question,
    choices: spaces.map(({ id, name }) => ({
      id,
      name,
      spaceName: null,
      description: "",
    })),
  };
}
