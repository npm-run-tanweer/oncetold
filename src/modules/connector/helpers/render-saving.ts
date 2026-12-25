import type {
  CreateProjectOutcome,
  FactResult,
  SaveFactsOutcome,
  StoredFactResult,
} from "@/modules/facts/types/fact-saving.types";
import type { FinishFactsOutcome } from "@/modules/facts/types/fact-history.types";
import type { Project } from "@/modules/projects/types/projects.types";

import type { ToolAnswer } from "../types/connector.types";
import {
  renderChoices,
  renderNeedsChoice,
} from "./render-choices";

export function renderSaving(
  outcome: SaveFactsOutcome,
): ToolAnswer {
  if (outcome.status === "needs_choice") {
    return {
      outcome: "needs_choice",
      text: renderNeedsChoice(outcome, { isSaving: true }),
    };
  }
  if (outcome.status === "refused") {
    return {
      outcome: "refused",
      text: `Nothing was saved. ${outcome.reason}`,
    };
  }
  return {
    outcome: outcome.results.every(
      (result) => result.status === "refused",
    )
      ? "refused"
      : "ok",
    text: renderFactResults(outcome.results),
  };
}

export function renderProjectCreation(
  outcome: CreateProjectOutcome,
): ToolAnswer {
  switch (outcome.status) {
    case "needs_choice": {
      return {
        outcome: "needs_choice",
        text: `Nothing was saved. ${renderNeedsChoice(outcome, { isSaving: false })}`,
      };
    }
    case "refused": {
      return {
        outcome: "refused",
        text: `Nothing was saved. ${outcome.reason}`,
      };
    }
    case "similar_exists": {
      return {
        outcome: "needs_choice",
        text: [
          "Nothing was created, because the name is close to a project that is already there:",
          renderChoices(
            outcome.similarProjects.map((project) => ({
              ...project,
              isArchived: project.archivedAt !== null,
            })),
          ),
          "Ask the person whether it is the same one. If it is, use its id with save_facts. If it isn't, call create_project again with even_if_similar set to true.",
        ].join("\n"),
      };
    }
    default: {
      const place = describeProject(outcome.project);
      return {
        outcome: "ok",
        text: [
          outcome.status === "created"
            ? `Created ${place}.`
            : `This project already exists: ${place}. No second one was created.`,
          renderFactResults(outcome.results),
        ]
          .filter(Boolean)
          .join("\n"),
      };
    }
  }
}

export function renderFinishing(
  outcome: FinishFactsOutcome,
): ToolAnswer {
  if (outcome.status === "refused") {
    return {
      outcome: "refused",
      text: `Nothing was changed. ${outcome.reason}`,
    };
  }
  return {
    outcome: outcome.results.some(
      (result) => result.status === "finished",
    )
      ? "ok"
      : "refused",
    text: outcome.results
      .map((result, index) =>
        result.status === "finished"
          ? `${index + 1}. ${result.factId} is finished: "${result.text}"`
          : `${index + 1}. ${result.factId} wasn't changed. ${result.reason}${result.replacedById ? ` The newer one is ${result.replacedById}.` : ""}`,
      )
      .join("\n"),
  };
}

function describeProject(project: Project): string {
  const state = project.archivedAt ? ", archived" : "";
  return `${project.name} (${project.id}), in space ${project.spaceName}${state}`;
}

function renderFactResults(results: FactResult[]): string {
  const lines = results.map(
    (result, index) =>
      `${index + 1}. ${renderFactResult(result)}`,
  );
  const hints = results.flatMap((result) =>
    result.status === "refused"
      ? []
      : renderSimilarFacts(result),
  );
  return [...lines, ...hints].join("\n");
}

function renderFactResult(result: FactResult): string {
  if (result.status === "refused") {
    return `Not saved. ${result.reason}`;
  }
  const { factId, replacedFactIds, notReplaced } = result;
  return [
    result.status === "saved"
      ? `Saved as ${factId}.`
      : `Already known as ${factId}. Nothing new was stored.`,
    replacedFactIds.length > 0
      ? `It replaces ${replacedFactIds.join(", ")}.`
      : "",
    ...notReplaced,
  ]
    .filter(Boolean)
    .join(" ");
}

function renderSimilarFacts(
  result: StoredFactResult,
): string[] {
  return result.similarFacts.map(
    ({ id, text }) =>
      `Similar to ${result.factId}: ${id} "${text}". If the new fact takes its place, call save_facts again with the same text and put ${id} in replaces.`,
  );
}
