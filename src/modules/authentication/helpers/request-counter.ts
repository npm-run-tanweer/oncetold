import type { UsageLimitsService } from "@/modules/usage-limits/services/usage-limits.service";

/**
 * The library's own counter only starts again after a
 * minute without any request, which never comes for an
 * assistant that many people use.
 */
export function createRequestCounter(
  usageLimitsService: UsageLimitsService,
) {
  return {
    consume: async (
      key: string,
      limit: { window: number; max: number },
    ) => {
      const { isAllowed, secondsLeft } =
        usageLimitsService.takeFrom(`requests:${key}`, {
          maximumCount: limit.max,
          seconds: limit.window,
        });
      return {
        allowed: isAllowed,
        retryAfter: isAllowed ? null : secondsLeft,
      };
    },
  };
}
