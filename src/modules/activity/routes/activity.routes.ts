import { createPersonRoutes } from "@/server/http/application-context";

import type { ActivityController } from "../controllers/activity.controller";

export function createActivityRoutes(
  controller: ActivityController,
) {
  return createPersonRoutes()
    .get("/", controller.list)
    .get("/days", controller.listDays)
    .get("/setup-progress", controller.readSetupProgress);
}
