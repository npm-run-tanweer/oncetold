import type { GenericEndpointContext } from "better-auth";
import { getIP } from "better-auth/api";
import type { Pool } from "pg";

import type { UsageLimitsService } from "@/modules/usage-limits/services/usage-limits.service";

/** Whether we may look up what an app says about itself. */
export async function isApplicationAllowed(
  clientId: string,
  context: GenericEndpointContext,
  {
    signInPool,
    usageLimitsService,
  }: {
    signInPool: Pool;
    usageLimitsService: UsageLimitsService;
  },
): Promise<boolean> {
  const known = await signInPool.query(
    'select 1 from auth."oauthClient" where "clientId" = $1',
    [clientId],
  );
  if (known.rows.length > 0) return true;
  const visitorAddress =
    context.request &&
    getIP(context.request, context.context.options);
  return usageLimitsService.isWithinLimit(
    "newApplications",
    visitorAddress ?? "unknown",
  );
}
