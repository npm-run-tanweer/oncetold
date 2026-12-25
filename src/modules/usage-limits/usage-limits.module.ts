import { UsageLimitsService } from "./services/usage-limits.service";

export function createUsageLimitsModule() {
  return { usageLimitsService: new UsageLimitsService() };
}

export type UsageLimitsModule = ReturnType<
  typeof createUsageLimitsModule
>;
