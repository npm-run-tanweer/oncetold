import { createPersonRoutes } from "@/server/http/application-context";

import type { SummariesController } from "../controllers/summaries.controller";

export function createSummariesRoutes(
  controller: SummariesController,
) {
  return createPersonRoutes().get(
    "/:projectId",
    controller.readText,
  );
}
