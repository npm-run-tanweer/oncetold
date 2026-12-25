import { Hono } from "hono";

import { servicePaths } from "@/configuration/service-paths";

import type { AuthenticationController } from "../controllers/authentication.controller";
import { OPEN_PATHS } from "../domain/authentication.constants";

const METADATA_PATH =
  "/.well-known/oauth-authorization-server";

export function createAuthenticationRoutes(
  controller: AuthenticationController,
) {
  return (
    new Hono()
      .on(
        ["GET", "POST"],
        OPEN_PATHS.map(
          (path) => `${servicePaths.authentication}${path}`,
        ),
        controller.answer,
      )
      // The standard puts our path after the fixed part.
      // Older assistants look at the plain address.
      .get(
        `${METADATA_PATH}${servicePaths.authentication}`,
        controller.describeServer,
      )
      .get(METADATA_PATH, controller.describeServer)
  );
}
