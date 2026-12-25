import { countCharacters } from "@/common/text/clean-text";
import { limits } from "@/configuration/limits";

/** How much too long a fact is, counted as on the server. */
export function countExtraCharacters(text: string): number {
  return Math.max(
    0,
    countCharacters(text) - limits.factCharacters,
  );
}
