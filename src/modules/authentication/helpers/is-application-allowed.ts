import type { GenericEndpointContext } from "better-auth";
import { getIP } from "better-auth/api";
import type { Db } from "mongodb";

import type { UsageLimitsService } from "@/modules/usage-limits/services/usage-limits.service";

/** Whether we may look up what an app says about itself. */
export async function isApplicationAllowed(
  clientId: string,
  context: GenericEndpointContext,
  {
    database,
    usageLimitsService,
  }: {
    database: Db;
    usageLimitsService: UsageLimitsService;
  },
): Promise<boolean> {
  const known = await database
    .collection("oauthClient")
    .findOne(
      { clientId },
      { projection: { _id: 1 } },
    );
  if (known) return true;
  const visitorAddress =
    context.request &&
    getIP(context.request, context.context.options);
  return usageLimitsService.isWithinLimit(
    "newApplications",
    visitorAddress ?? "unknown",
  );
}
