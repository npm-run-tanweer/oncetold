import { createPersonRoutes } from "@/server/http/application-context";

import type { FactsController } from "../controllers/facts.controller";
import type { LookAlikesController } from "../controllers/look-alikes.controller";

export function createFactsRoutes(
  controller: FactsController,
) {
  return createPersonRoutes()
    .get("/", controller.list)
    .post("/", controller.create)
    .get("/source-labels", controller.listSourceLabels)
    .post("/finishing", controller.finish)
    .post("/undo", controller.undo)
    .post("/restoring", controller.restore)
    .post("/deletion-preview", controller.previewDeletion)
    .post("/deletion", controller.remove)
    .get("/:factId", controller.read)
    .put("/:factId", controller.update)
    .put("/:factId/pin", controller.setPinned)
    .put("/:factId/project", controller.move)
    .get(
      "/:factId/earlier-versions",
      controller.listEarlierVersions,
    );
}

export function createProjectMergesRoutes(
  controller: FactsController,
) {
  return createPersonRoutes().post(
    "/",
    controller.mergeProjects,
  );
}

export function createLookAlikesRoutes(
  controller: LookAlikesController,
) {
  return createPersonRoutes()
    .get("/", controller.list)
    .post("/settlement", controller.settle);
}
