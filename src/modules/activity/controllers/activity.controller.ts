import {
  type PersonContext,
  readPersonId,
} from "@/server/http/application-context";
import { readQuery } from "@/server/http/read-request";

import {
  activityListSchema,
  dailyActivitySchema,
} from "../schemas/activity.schemas";
import type { ActivityService } from "../services/activity.service";
import type { ActivityAction } from "../types/activity.types";

const ACTIONS_TO_SHOW: Record<
  "reads" | "changes",
  ActivityAction[]
> = {
  reads: ["read", "searched"],
  changes: ["saved", "finished", "created_project"],
};

export class ActivityController {
  constructor(
    private readonly activityService: ActivityService,
  ) {}

  readonly list = async (context: PersonContext) => {
    const { show, ...filters } = readQuery(
      context,
      activityListSchema,
    );
    return context.json(
      await this.activityService.listActivity(
        readPersonId(context),
        {
          ...filters,
          actions: show && ACTIONS_TO_SHOW[show],
        },
      ),
    );
  };

  readonly listDays = async (context: PersonContext) => {
    const { days } = readQuery(
      context,
      dailyActivitySchema,
    );
    return context.json(
      await this.activityService.listDailyActivity(
        readPersonId(context),
        days,
      ),
    );
  };

  /** Ticks off the setup test on the Connections page. */
  readonly readSetupProgress = async (
    context: PersonContext,
  ) =>
    context.json({
      hasSharedProject:
        await this.activityService.hasSharedProject(
          readPersonId(context),
        ),
    });
}
