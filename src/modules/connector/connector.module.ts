import type { Environment } from "@/configuration/environment";
import type { AuthenticationModule } from "@/modules/authentication/authentication.module";
import type { ConnectionsModule } from "@/modules/connections/connections.module";
import type { FactsModule } from "@/modules/facts/facts.module";
import type { SearchModule } from "@/modules/search/search.module";
import type { SummariesModule } from "@/modules/summaries/summaries.module";
import type { UsageLimitsModule } from "@/modules/usage-limits/usage-limits.module";

import { ConnectorController } from "./controllers/connector.controller";
import { SummaryAddressController } from "./controllers/summary-address.controller";
import { createConnectorRoutes } from "./routes/connector.routes";
import { AccessTokensService } from "./services/access-tokens.service";
import { ConnectorService } from "./services/connector.service";
import { ToolsService } from "./services/tools.service";

export function createConnectorModule({
  environment,
  authentication,
  connections,
  facts,
  search,
  summaries,
  usageLimits,
}: {
  environment: Environment;
  authentication: AuthenticationModule;
  connections: ConnectionsModule;
  facts: FactsModule;
  search: SearchModule;
  summaries: SummariesModule;
  usageLimits: UsageLimitsModule;
}) {
  const { connectionsService } = connections;
  const { summariesService } = summaries;
  const { usageLimitsService } = usageLimits;
  const addresses = {
    issuer: authentication.issuer,
    connector: environment.connectorUrl,
  };

  const toolsService = new ToolsService(
    summariesService,
    search.searchService,
    facts.factSavingService,
    facts.factsService,
    usageLimitsService,
  );
  const connectorController = new ConnectorController(
    new ConnectorService(
      toolsService,
      usageLimitsService,
      environment.applicationUrl,
    ),
    new AccessTokensService(
      authentication.authentication,
      connectionsService,
      addresses,
    ),
    addresses,
  );
  const summaryAddressController =
    new SummaryAddressController(
      connectionsService,
      summariesService,
      usageLimitsService,
    );
  return {
    routes: createConnectorRoutes(
      connectorController,
      summaryAddressController,
    ),
  };
}
