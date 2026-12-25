import { limits } from "@/configuration/limits";
import type { FactSavingService } from "@/modules/facts/services/fact-saving.service";
import type { FactsService } from "@/modules/facts/services/facts.service";
import type { FactToSave } from "@/modules/facts/types/fact-saving.types";
import type { SearchService } from "@/modules/search/services/search.service";
import type { SummariesService } from "@/modules/summaries/services/summaries.service";
import type { UsageLimitsService } from "@/modules/usage-limits/services/usage-limits.service";

import { renderNeedsChoice } from "../helpers/render-choices";
import {
  renderOverview,
  renderProjectContext,
  renderSearch,
} from "../helpers/render-reading";
import {
  renderFinishing,
  renderProjectCreation,
  renderSaving,
} from "../helpers/render-saving";
import type {
  CloseFactsInput,
  CreateProjectInput,
  GetContextInput,
  SaveFactsInput,
  SearchFactsInput,
} from "../schemas/tools.schemas";
import type { ToolAnswer } from "../types/connector.types";

const CURSOR_PATTERN = /^\d{1,6}$/;

/** What each tool does, for one connection at a time. */
export class ToolsService {
  constructor(
    private readonly summariesService: SummariesService,
    private readonly searchService: SearchService,
    private readonly factSavingService: FactSavingService,
    private readonly factsService: FactsService,
    private readonly usageLimitsService: UsageLimitsService,
  ) {}

  async getContext(
    connectionId: string,
    { project, space }: GetContextInput,
  ): Promise<ToolAnswer> {
    const identity = {
      kind: "connection",
      connectionId,
    } as const;
    if (!project?.trim()) {
      const outcome =
        await this.summariesService.readOverview(identity, {
          space,
        });
      return outcome.status === "found"
        ? {
            outcome: "ok",
            text: renderOverview(outcome.overview),
          }
        : {
            outcome: "needs_choice",
            text: renderNeedsChoice(outcome, {
              isSaving: false,
            }),
          };
    }

    const outcome = await this.summariesService.readSummary(
      identity,
      { project, space },
    );
    return outcome.status === "found"
      ? {
          outcome: "ok",
          text: renderProjectContext(
            outcome.summary,
            outcome.isNearMatch,
          ),
        }
      : {
          outcome: "needs_choice",
          text: renderNeedsChoice(outcome, {
            isSaving: false,
          }),
        };
  }

  async searchFacts(
    connectionId: string,
    input: SearchFactsInput,
  ): Promise<ToolAnswer> {
    const cursor = input.cursor?.trim() ?? "0";
    if (!CURSOR_PATTERN.test(cursor)) {
      return {
        outcome: "refused",
        text: "This cursor isn't valid. Search again without it.",
      };
    }
    const outcome = await this.searchService.searchFacts(
      { kind: "connection", connectionId },
      {
        queries: input.queries ?? [],
        project: input.project,
        space: input.space,
        isHistoryIncluded: input.include_past ?? false,
        offset: Number(cursor),
      },
    );
    return outcome.status === "found"
      ? { outcome: "ok", text: renderSearch(outcome) }
      : {
          outcome: "needs_choice",
          text: renderNeedsChoice(outcome, {
            isSaving: false,
          }),
        };
  }

  async saveFacts(
    connectionId: string,
    { project, space, facts }: SaveFactsInput,
  ): Promise<ToolAnswer> {
    return (
      this.refuseTooManyChanges(
        connectionId,
        facts.length,
      ) ??
      renderSaving(
        await this.factSavingService.saveFacts(
          { kind: "connection", connectionId },
          {
            project,
            space,
            facts: facts.map((fact) => toFactToSave(fact)),
          },
        ),
      )
    );
  }

  async closeFacts(
    connectionId: string,
    { facts, reason }: CloseFactsInput,
  ): Promise<ToolAnswer> {
    return (
      this.refuseTooManyChanges(
        connectionId,
        facts.length,
      ) ??
      renderFinishing(
        await this.factsService.finishFacts(
          { kind: "connection", connectionId },
          { factIds: facts, reason },
        ),
      )
    );
  }

  async createProject(
    connectionId: string,
    input: CreateProjectInput,
  ): Promise<ToolAnswer> {
    const facts = input.facts ?? [];
    return (
      this.refuseTooManyChanges(
        connectionId,
        facts.length,
      ) ??
      renderProjectCreation(
        await this.factSavingService.createProject(
          { kind: "connection", connectionId },
          {
            name: input.name,
            description: input.description,
            nicknames: input.nicknames ?? [],
            space: input.space,
            facts: facts.map((fact) => toFactToSave(fact)),
            isSimilarAllowed:
              input.even_if_similar ?? false,
          },
        ),
      )
    );
  }

  private refuseTooManyChanges(
    connectionId: string,
    changeCount: number,
  ): ToolAnswer | null {
    return this.usageLimitsService.isWithinLimit(
      "factChanges",
      connectionId,
      changeCount,
    )
      ? null
      : {
          outcome: "refused",
          text: `Nothing was saved. One assistant can save or finish ${limits.factChangesPerHour} facts an hour. Try again later.`,
        };
  }
}

function toFactToSave(
  fact: SaveFactsInput["facts"][number],
): FactToSave {
  return {
    text: fact.text,
    kind: fact.kind,
    isAboutPerson: fact.about_person,
    replaces: fact.replaces,
  };
}
