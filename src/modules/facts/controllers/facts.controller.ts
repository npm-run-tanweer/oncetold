import { findSearchTerms } from "@/common/text/split-into-words";
import {
  type PersonContext,
  readParameter,
  readPersonId,
} from "@/server/http/application-context";
import {
  readBody,
  readQuery,
} from "@/server/http/read-request";

import {
  factChangesSchema,
  factFinishingSchema,
  factIdsSchema,
  factListSchema,
  factPinSchema,
  factProjectSchema,
  newFactsSchema,
  projectMergeSchema,
} from "../schemas/facts.schemas";
import type { FactHistoryService } from "../services/fact-history.service";
import type { FactMovingService } from "../services/fact-moving.service";
import type { FactSavingService } from "../services/fact-saving.service";
import type { FactsService } from "../services/facts.service";

export class FactsController {
  constructor(
    private readonly factsService: FactsService,
    private readonly factSavingService: FactSavingService,
    private readonly factHistoryService: FactHistoryService,
    private readonly factMovingService: FactMovingService,
  ) {}

  readonly list = async (context: PersonContext) => {
    const { about, kind, search, offset, ...filters } =
      readQuery(context, factListSchema);
    return context.json(
      await this.factsService.listFacts(
        readPersonId(context),
        {
          ...filters,
          kinds: kind && [kind],
          isAboutPerson: about && about === "person",
          searchTerms: search
            ? findSearchTerms([search])
            : [],
        },
        offset,
      ),
    );
  };

  readonly listSourceLabels = async (
    context: PersonContext,
  ) =>
    context.json(
      await this.factsService.listSourceLabels(
        readPersonId(context),
      ),
    );

  readonly create = async (context: PersonContext) => {
    const { projectId, spaceId, importedFrom, facts } =
      await readBody(context, newFactsSchema);
    return context.json(
      await this.factSavingService.saveFacts(
        {
          kind: "person",
          personId: readPersonId(context),
        },
        { project: projectId, space: spaceId, facts },
        importedFrom,
      ),
    );
  };

  readonly read = async (context: PersonContext) =>
    context.json(
      await this.factsService.getFact(
        readPersonId(context),
        readParameter(context, "factId"),
      ),
    );

  readonly update = async (context: PersonContext) =>
    context.json(
      await this.factsService.editFact(
        readPersonId(context),
        readParameter(context, "factId"),
        await readBody(context, factChangesSchema),
      ),
    );

  readonly setPinned = async (context: PersonContext) => {
    const { isPinned } = await readBody(
      context,
      factPinSchema,
    );
    await this.factsService.setPinned(
      readPersonId(context),
      readParameter(context, "factId"),
      isPinned,
    );
    return context.body(null, 204);
  };

  readonly move = async (context: PersonContext) => {
    const { projectId } = await readBody(
      context,
      factProjectSchema,
    );
    await this.factMovingService.moveFact(
      readPersonId(context),
      readParameter(context, "factId"),
      projectId,
    );
    return context.body(null, 204);
  };

  readonly listEarlierVersions = async (
    context: PersonContext,
  ) =>
    context.json(
      await this.factsService.listEarlierVersions(
        readPersonId(context),
        readParameter(context, "factId"),
      ),
    );

  readonly finish = async (context: PersonContext) =>
    context.json(
      await this.factsService.finishFacts(
        {
          kind: "person",
          personId: readPersonId(context),
        },
        await readBody(context, factFinishingSchema),
      ),
    );

  readonly undo = async (context: PersonContext) => {
    const { factIds } = await readBody(
      context,
      factIdsSchema,
    );
    return context.json(
      await this.factHistoryService.undoFacts(
        readPersonId(context),
        factIds,
      ),
    );
  };

  readonly restore = async (context: PersonContext) => {
    const { factIds } = await readBody(
      context,
      factIdsSchema,
    );
    return context.json(
      await this.factHistoryService.restoreFacts(
        readPersonId(context),
        factIds,
      ),
    );
  };

  readonly previewDeletion = async (
    context: PersonContext,
  ) => {
    const { factIds } = await readBody(
      context,
      factIdsSchema,
    );
    return context.json(
      await this.factHistoryService.previewDeletion(
        readPersonId(context),
        factIds,
      ),
    );
  };

  readonly remove = async (context: PersonContext) => {
    const { factIds } = await readBody(
      context,
      factIdsSchema,
    );
    return context.json(
      await this.factHistoryService.deleteFacts(
        readPersonId(context),
        factIds,
      ),
    );
  };

  readonly mergeProjects = async (
    context: PersonContext,
  ) => {
    const { projectId, remainingProjectId } =
      await readBody(context, projectMergeSchema);
    return context.json(
      await this.factMovingService.mergeProjects(
        readPersonId(context),
        projectId,
        remainingProjectId,
      ),
    );
  };
}
