import { Hono } from "hono";
import type { RequestIdVariables } from "hono/request-id";

import { product } from "@/configuration/product";

import type { ConnectorController } from "../controllers/connector.controller";
import type { SummaryAddressController } from "../controllers/summary-address.controller";

const RESOURCE_PATH =
  "/.well-known/oauth-protected-resource";

export function createConnectorRoutes(
  connectorController: ConnectorController,
  summaryAddressController: SummaryAddressController,
) {
  return new Hono<{ Variables: RequestIdVariables }>()
    .all(product.connectorPath, connectorController.answer)
    .get(
      RESOURCE_PATH,
      connectorController.describeResource,
    )
    .get(
      `${RESOURCE_PATH}${product.connectorPath}`,
      connectorController.describeResource,
    )
    .get(
      "/v1/projects/:projectId/summary",
      summaryAddressController.readSummary,
    );
}
