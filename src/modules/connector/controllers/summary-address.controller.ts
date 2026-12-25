import type { Context } from "hono";

import { ApplicationError } from "@/common/application-error";
import { isIdentifier } from "@/common/identifiers";
import type { ConnectionsService } from "@/modules/connections/services/connections.service";
import type { SummariesService } from "@/modules/summaries/services/summaries.service";
import type { UsageLimitsService } from "@/modules/usage-limits/services/usage-limits.service";

import { renderProjectContext } from "../helpers/render-reading";

const BEARER_PATTERN = /^Bearer\s+(\S+)$/i;

/** Where the add-on loads a project's summary from. */
export class SummaryAddressController {
  constructor(
    private readonly connectionsService: ConnectionsService,
    private readonly summariesService: SummariesService,
    private readonly usageLimitsService: UsageLimitsService,
  ) {}

  readonly readSummary = async (
    context: Context,
  ): Promise<Response> => {
    const connectionId = await this.requireConnection(
      context.req.header("Authorization"),
    );
    if (
      !this.usageLimitsService.isWithinLimit(
        "calls",
        connectionId,
      )
    ) {
      throw new ApplicationError(
        "too_many_requests",
        "Too many requests. Try again in a minute.",
      );
    }

    const projectId = context.req.param("projectId") ?? "";
    const outcome = isIdentifier("project", projectId)
      ? await this.summariesService.readSummary(
          { kind: "connection", connectionId },
          { project: projectId },
        )
      : null;
    if (outcome?.status !== "found") {
      throw new ApplicationError(
        "not_found",
        "This project isn't available.",
      );
    }
    return context.text(
      renderProjectContext(outcome.summary, false),
    );
  };

  private async requireConnection(
    authorization: string | undefined,
  ): Promise<string> {
    const key = authorization?.match(BEARER_PATTERN)?.[1];
    const connectionId =
      key &&
      (await this.connectionsService.findConnectionIdByKey(
        key,
      ));
    if (!connectionId) {
      throw new ApplicationError(
        "not_signed_in",
        "This key isn't valid any more.",
      );
    }
    return connectionId;
  }
}
