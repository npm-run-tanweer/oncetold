import { cimd } from "@better-auth/cimd";
import { fetchClientMetadataResource } from "@better-auth/cimd/node";
import { oauthProvider } from "@better-auth/oauth-provider";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { APIError } from "better-auth/api";
import { emailOTP, jwt } from "better-auth/plugins";
import type { Db } from "mongodb";

import {
  durations,
  SIGN_IN_CODE_ATTEMPTS,
  SIGN_IN_CODE_LENGTH,
} from "@/configuration/durations";
import type { Environment } from "@/configuration/environment";
import type { UsageLimitsService } from "@/modules/usage-limits/services/usage-limits.service";
import { limits } from "@/configuration/limits";
import { product } from "@/configuration/product";
import { servicePaths } from "@/configuration/service-paths";
import { websitePages } from "@/configuration/website-pages";
import {
  CONNECTION_CLAIM,
  CONNECTOR_SCOPES,
} from "../domain/authentication.constants";
import { isEmailAllowedToSignUp } from "../domain/sign-up-rules";
import { createCodeLimitHooks } from "../helpers/code-limit-hooks";
import { isApplicationAllowed } from "../helpers/is-application-allowed";
import { createRequestCounter } from "../helpers/request-counter";
import { writeSignInCodeEmail } from "../helpers/sign-in-code-email";
import { UnsentEmails } from "../helpers/unsent-emails";
import { writeLibraryLog } from "../helpers/write-library-log";
import type { EmailSender } from "../types/authentication.types";
import type { ApprovalContext } from "./approval-context";

interface AuthenticationOptions {
  environment: Environment;
  database: Db;
  emailSender: EmailSender;
  approvalContext: ApprovalContext;
  usageLimitsService: UsageLimitsService;
  prepareNewAccount: (personId: string) => Promise<void>;
}

export type Authentication = ReturnType<
  typeof createAuthentication
>;

/** Sets up the library that handles every sign-in. */
export function createAuthentication({
  environment,
  database,
  emailSender,
  approvalContext,
  usageLimitsService,
  prepareNewAccount,
}: AuthenticationOptions) {
  const unsentEmails = new UnsentEmails(emailSender);
  return betterAuth({
    appName: product.name,
    baseURL: environment.applicationUrl,
    basePath: servicePaths.authentication,
    secret: environment.authenticationSecret,
    database: mongodbAdapter(database),
    telemetry: { enabled: false },
    hooks: createCodeLimitHooks(
      usageLimitsService,
      unsentEmails,
    ),
    logger: { log: writeLibraryLog },
    rateLimit: {
      customStorage: createRequestCounter(
        usageLimitsService,
      ),
    },
    onAPIError: {
      errorURL: `${environment.applicationUrl}${websitePages.connectionProblem}`,
    },
    socialProviders: environment.google
      ? { google: environment.google }
      : {},
    session: {
      expiresIn: durations.websiteSession,
      updateAge: durations.websiteSessionRenewal,
      freshAge: durations.freshSignIn,
    },
    user: {
      additionalFields: {
        timeZone: {
          type: "string",
          fieldName: "time_zone",
          required: false,
          input: false,
        },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            if (
              !isEmailAllowedToSignUp(
                user.email,
                environment.allowedSignUpEmails,
              )
            ) {
              throw new APIError("FORBIDDEN", {
                code: "SIGN_UP_BY_INVITATION",
                message:
                  "Sign-up is by invitation for now.",
              });
            }
          },
          after: (user) => prepareNewAccount(user.id),
        },
      },
    },
    plugins: [
      emailOTP({
        otpLength: SIGN_IN_CODE_LENGTH,
        expiresIn: durations.signInCode,
        allowedAttempts: SIGN_IN_CODE_ATTEMPTS,
        storeOTP: "hashed",
        // Everyone in an office can have the same address.
        rateLimit: {
          window: durations.oneMinute,
          max: limits.signInRequestsPerMinute,
        },
        sendVerificationOTP: ({ email, otp }, context) =>
          unsentEmails.send(
            writeSignInCodeEmail(email, otp),
            context?.request,
          ),
      }),
      jwt({
        disableSettingJwtHeader: true,
        jwks: { rotationInterval: durations.signingKey },
      }),
      oauthProvider({
        scopes: [...CONNECTOR_SCOPES],
        resources: [environment.connectorUrl],
        enforcePerClientResources: false,
        grantTypes: ["authorization_code", "refresh_token"],
        loginPage: websitePages.signIn,
        consentPage: websitePages.approval,
        allowDynamicClientRegistration: true,
        allowUnauthenticatedClientRegistration: true,
        clientRegistrationDefaultApplicationType: "infer",
        signedQueryExpiresIn: durations.approvalRequest,
        accessTokenExpiresIn: durations.accessToken,
        refreshTokenExpiresIn: durations.refreshToken,
        refreshTokenReuseInterval:
          durations.refreshTokenRepeat,
        // All users of an assistant share its few servers.
        rateLimit: {
          token: {
            window: durations.oneMinute,
            max: limits.renewalsPerMinute,
          },
          register: {
            window: durations.oneMinute,
            max: limits.registrationsPerMinute,
          },
        },
        postLogin: {
          page: websitePages.approval,
          shouldRedirect: () => false,
          consentReferenceId: () =>
            approvalContext.readConnectionId(),
        },
        customAccessTokenClaims: ({ referenceId }) => ({
          [CONNECTION_CLAIM]: referenceId,
        }),
      }),
      cimd({
        fetchClientMetadataResource,
        metadataProfile: "mcp-2026-07-28",
        metadataStaleIfError:
          durations.applicationWithoutDescription,
        maxCacheEntries: limits.rememberedApplications,
        // The library counts all visitors together, so one
        // of them could use up everybody's. We count each
        // visitor's new apps, and known apps always pass.
        isMetadataDocumentUrlAllowed: (clientId, context) =>
          isApplicationAllowed(clientId, context, {
            database,
            usageLimitsService,
          }),
        metadataFetchPolicy: {
          maximumFetchesPerMinute:
            limits.applicationDescriptionsPerMinute,
          maximumFetchesPerOriginPerMinute:
            limits.applicationDescriptionsPerMinute,
          maximumConcurrentFetches:
            limits.applicationDescriptionsAtOnce,
          maximumConcurrentFetchesPerOrigin:
            limits.applicationDescriptionsAtOnce,
        },
      }),
    ],
  });
}
