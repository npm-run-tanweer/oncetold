import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { csrf } from "hono/csrf";
import { requestId } from "hono/request-id";
import type { Pool } from "pg";

import { ApplicationError } from "@/common/application-error";
import type {
  Environment,
  ServiceDetails,
} from "@/configuration/environment";
import { limits } from "@/configuration/limits";
import { servicePaths } from "@/configuration/service-paths";
import type { DatabaseGateway } from "@/database/database-gateway";
import { createAccountsModule } from "@/modules/accounts/accounts.module";
import { createApprovalsModule } from "@/modules/approvals/approvals.module";
import { createAuthenticationModule } from "@/modules/authentication/authentication.module";
import type { EmailSender } from "@/modules/authentication/types/authentication.types";
import { createConnectorModule } from "@/modules/connector/connector.module";
import { createServiceStatusModule } from "@/modules/service-status/service-status.module";
import { createUsageLimitsModule } from "@/modules/usage-limits/usage-limits.module";

import { createModules } from "./create-modules";
import { createPersonRoutes } from "./http/application-context";
import { handleError } from "./http/handle-errors";
import { requirePerson } from "./http/require-person";

/**
 * Puts the whole server together: sign-in, the website's
 * API, and the address that assistants connect to.
 */
export function createApplication({
  environment,
  gateway,
  signInPool,
  emailSender,
}: {
  environment: Environment;
  gateway: DatabaseGateway;
  signInPool: Pool;
  emailSender: EmailSender;
}) {
  const modules = createModules({ gateway, signInPool });
  const usageLimits = createUsageLimitsModule();
  const serviceStatus = createServiceStatusModule({
    gateway,
  });
  const authentication = createAuthenticationModule({
    ...modules,
    environment,
    signInPool,
    emailSender,
    usageLimits,
  });
  const approvals = createApprovalsModule({
    ...modules,
    environment,
    signInPool,
    authentication,
  });
  const accounts = createAccountsModule({
    ...modules,
    signInPool,
    authentication,
  });
  const connector = createConnectorModule({
    ...modules,
    environment,
    authentication,
    usageLimits,
  });

  const websiteRoutes = createPersonRoutes()
    .use(csrf({ origin: environment.applicationUrl }))
    .use(requirePerson(authentication.sessionsService))
    .route("/account", accounts.routes)
    .route("/activity", modules.activity.routes)
    .route("/approvals", approvals.routes)
    .route("/connections", modules.connections.routes)
    .route("/facts", modules.facts.routes)
    .route("/look-alikes", modules.facts.lookAlikesRoutes)
    .route(
      "/project-merges",
      modules.facts.projectMergesRoutes,
    )
    .route("/projects", modules.projects.routes)
    .route("/spaces", modules.spaces.routes)
    .route("/summaries", modules.summaries.routes);

  const routes = new Hono()
    .use(requestId())
    .use(
      `${servicePaths.authentication}/*`,
      bodyLimit({
        maxSize: limits.signInRequestBytes,
        onError: refuseLongRequest,
      }),
    )
    .use(
      "/api/*",
      bodyLimit({
        maxSize: limits.requestBytes,
        onError: refuseLongRequest,
      }),
    )
    .route("/", serviceStatus.routes)
    .route("/", authentication.routes)
    .route("/", connector.routes)
    .route("/api", websiteRoutes)
    .notFound(() => {
      throw new ApplicationError(
        "not_found",
        "This address doesn't exist.",
      );
    })
    .onError(handleError);

  const serviceDetails: ServiceDetails = {
    connectorUrl: environment.connectorUrl,
    isOnThisComputer: environment.isOnThisComputer,
    addOn: environment.addOn,
  };

  return {
    applicationUrl: environment.applicationUrl,
    serviceDetails,
    answer: (request: Request): Promise<Response> =>
      Promise.resolve(routes.fetch(request)),
    readSignedInPerson: (headers: Headers) =>
      authentication.sessionsService.readSignedInPerson(
        headers,
      ),
    readStatus: () =>
      serviceStatus.serviceStatusService.readStatus(),
    recordUptime: () =>
      serviceStatus.serviceStatusService.recordMinute(),
    /** What the sign-in page can offer. */
    signInMethods: {
      hasGoogle: environment.google !== null,
      hasEmailCode:
        environment.email !== null ||
        environment.isOnThisComputer,
      /** Without an email server, codes are printed. */
      isCodeInTerminal: environment.email === null,
    },
    /** The daily clean-up. */
    removeOldRecords: async (): Promise<void> => {
      await gateway.removeOldRecords();
      await authentication.removeExpiredRecords();
    },
  };
}

export type Application = ReturnType<
  typeof createApplication
>;

function refuseLongRequest(): never {
  throw new ApplicationError(
    "invalid_request",
    "This is too long to send in one go.",
  );
}
