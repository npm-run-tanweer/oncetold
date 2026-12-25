import type { Context } from "hono";

import type { ServiceStatusService } from "../services/service-status.service";

export class ServiceStatusController {
  constructor(
    private readonly serviceStatusService: ServiceStatusService,
  ) {}

  /** For programs that watch the service from outside. */
  readonly readHealth = async (
    context: Context,
  ): Promise<Response> => {
    const isReachable =
      await this.serviceStatusService.isWorking();
    return context.json(
      { isReachable },
      isReachable ? 200 : 503,
    );
  };
}
