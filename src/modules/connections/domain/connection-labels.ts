import { countCharacters } from "@/common/text/clean-text";
import { createNameKey } from "@/common/text/comparison-keys";
import { limits } from "@/configuration/limits";

/**
 * Two accounts of one assistant become "Claude" and
 * "Claude 2", so that facts show which one saved them.
 */
export function chooseFreeLabel(
  label: string,
  takenLabels: string[],
): string {
  const takenKeys = new Set(
    takenLabels.map((taken) => createNameKey(taken)),
  );
  let freeLabel = label;
  for (
    let number = 2;
    takenKeys.has(createNameKey(freeLabel));
    number += 1
  ) {
    freeLabel = addNumber(label, number);
  }
  return freeLabel;
}

function addNumber(label: string, number: number): string {
  const ending = ` ${number}`;
  const longestStart =
    limits.connectionLabelCharacters -
    countCharacters(ending);
  return (
    [...label].slice(0, longestStart).join("").trimEnd() +
    ending
  );
}
