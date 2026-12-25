import { Hono } from "hono";

import type { ServiceStatusController } from "../controllers/service-status.controller";

/** Open to everyone, without signing in. */
export function createServiceStatusRoutes(
  controller: ServiceStatusController,
) {
  return new Hono().get(
    "/api/health",
    controller.readHealth,
  );
}
