import { createPersonRoutes } from "@/server/http/application-context";

import type { AccountsController } from "../controllers/accounts.controller";

export function createAccountsRoutes(
  controller: AccountsController,
) {
  return createPersonRoutes()
    .get("/", controller.read)
    .patch("/", controller.update)
    .get("/export", controller.download)
    .delete("/", controller.remove);
}
