import { createPersonRoutes } from "@/server/http/application-context";

import type { SpacesController } from "../controllers/spaces.controller";

export function createSpacesRoutes(
  controller: SpacesController,
) {
  return createPersonRoutes()
    .get("/", controller.list)
    .post("/", controller.create)
    .patch("/:spaceId", controller.rename)
    .delete("/:spaceId", controller.remove);
}
