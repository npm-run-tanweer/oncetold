import { createPersonRoutes } from "@/server/http/application-context";

import type { ConnectionsController } from "../controllers/connections.controller";

export function createConnectionsRoutes(
  controller: ConnectionsController,
) {
  return createPersonRoutes()
    .get("/", controller.list)
    .post("/session-keys", controller.createSessionKey)
    .put("/:connectionId/spaces", controller.changeAccess)
    .put("/:connectionId/label", controller.rename)
    .delete("/:connectionId", controller.disconnect);
}
