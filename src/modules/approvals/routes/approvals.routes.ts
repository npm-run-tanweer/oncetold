import { createPersonRoutes } from "@/server/http/application-context";

import type { ApprovalsController } from "../controllers/approvals.controller";

export function createApprovalsRoutes(
  controller: ApprovalsController,
) {
  return createPersonRoutes()
    .post("/", controller.approve)
    .post("/description", controller.describe)
    .post("/refusal", controller.decline);
}
