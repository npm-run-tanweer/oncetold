import {
  type PersonContext,
  readParameter,
  readPersonId,
} from "@/server/http/application-context";

import { renderSummary } from "../helpers/render-summary";
import type { SummariesService } from "../services/summaries.service";

export class SummariesController {
  constructor(
    private readonly summariesService: SummariesService,
  ) {}

  /** The text behind the button "Copy summary". */
  readonly readText = async (context: PersonContext) => {
    const summary =
      await this.summariesService.readSummaryForPerson(
        readPersonId(context),
        readParameter(context, "projectId"),
      );
    return context.text(
      renderSummary(summary, { hasIdentifiers: false }),
    );
  };
}
