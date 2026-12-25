import type { Pool } from "pg";

import type { Environment } from "@/configuration/environment";
import { servicePaths } from "@/configuration/service-paths";
import type { SpacesModule } from "@/modules/spaces/spaces.module";
import type { UsageLimitsModule } from "@/modules/usage-limits/usage-limits.module";

import { AuthenticationController } from "./controllers/authentication.controller";
import { SignInRecordsRepository } from "./repository/sign-in-records.repository";
import { createAuthenticationRoutes } from "./routes/authentication.routes";
import { ApprovalContext } from "./services/approval-context";
import { createAuthentication } from "./services/create-authentication";
import { SessionsService } from "./services/sessions.service";
import type { EmailSender } from "./types/authentication.types";

export function createAuthenticationModule({
  environment,
  signInPool,
  emailSender,
  spaces,
  usageLimits,
}: {
  environment: Environment;
  signInPool: Pool;
  emailSender: EmailSender;
  spaces: SpacesModule;
  usageLimits: UsageLimitsModule;
}) {
  const approvalContext = new ApprovalContext();
  const authentication = createAuthentication({
    environment,
    signInPool,
    emailSender,
    approvalContext,
    usageLimitsService: usageLimits.usageLimitsService,
    prepareNewAccount: (personId) =>
      spaces.spacesService.createFirstSpace(personId),
  });
  const signInRecords = new SignInRecordsRepository(
    signInPool,
  );
  return {
    authentication,
    approvalContext,
    /** How access tokens name the service that made them. */
    issuer: `${environment.applicationUrl}${servicePaths.authentication}`,
    sessionsService: new SessionsService(authentication),
    removeExpiredRecords: () =>
      signInRecords.removeExpired(),
    routes: createAuthenticationRoutes(
      new AuthenticationController(
        authentication,
        environment.connectorUrl,
      ),
    ),
  };
}

export type AuthenticationModule = ReturnType<
  typeof createAuthenticationModule
>;
