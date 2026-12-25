import { createPersonRoutes } from "@/server/http/application-context";

import type { ProjectsController } from "../controllers/projects.controller";

export function createProjectsRoutes(
  controller: ProjectsController,
) {
  return createPersonRoutes()
    .get("/", controller.list)
    .post("/", controller.create)
    .get("/:projectId", controller.read)
    .put("/:projectId", controller.update)
    .put("/:projectId/archiving", controller.setArchived)
    .put("/:projectId/space", controller.move)
    .delete("/:projectId", controller.remove);
}
