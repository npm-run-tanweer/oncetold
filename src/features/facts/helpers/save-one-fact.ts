import { RequestError } from "@/browser/request-error";
import type { StoredFactResult } from "@/modules/facts/types/fact-saving.types";
import type { FactKind } from "@/modules/facts/types/facts.types";

import { factsRequests } from "../requests/facts.requests";
import { explainUnsavedFact } from "./explain-unsaved-fact";

/** Where a new fact goes: a project, or about the person. */
export type FactDestination =
  { projectId: string } | { aboutPersonInSpaceId: string };

/** Saves a fact and turns a refusal into an error. */
export async function saveOneFact(
  destination: FactDestination,
  text: string,
  kind: FactKind,
): Promise<StoredFactResult> {
  const outcome = await factsRequests.save(
    "projectId" in destination
      ? {
          projectId: destination.projectId,
          facts: [{ text, kind }],
        }
      : {
          spaceId: destination.aboutPersonInSpaceId,
          facts: [{ text, kind, isAboutPerson: true }],
        },
  );
  const [result] =
    outcome.status === "done" ? outcome.results : [];
  if (result && result.status !== "refused") return result;
  throw new RequestError(
    "invalid_request",
    explainUnsavedFact(outcome, 0) ??
      "This fact couldn't be saved. Please try again.",
  );
}
