import { verifyOAuthQueryParams } from "@better-auth/oauth-provider";
import { APIError } from "better-auth/api";

import { ApplicationError } from "@/common/application-error";
import type { ApprovalContext } from "@/modules/authentication/services/approval-context";
import type { Authentication } from "@/modules/authentication/services/create-authentication";
import type { ConnectionsService } from "@/modules/connections/services/connections.service";
import type {
  Connection,
  SpaceAccess,
} from "@/modules/connections/types/connections.types";
import type { SpacesService } from "@/modules/spaces/services/spaces.service";

import { identifyApplication } from "../domain/identify-application";
import type { ApplicationsRepository } from "../repository/applications.repository";
import type {
  ApplicationIdentity,
  ApprovalRequest,
} from "../types/approvals.types";

interface RequestingApplication {
  clientId: string;
  identity: ApplicationIdentity;
}

/**
 * The step in which a person picks what an assistant may
 * open. Picking and approving happen in one request, so two
 * open tabs can't swap their spaces.
 */
export class ApprovalsService {
  constructor(
    private readonly authentication: Authentication,
    private readonly authenticationSecret: string,
    private readonly approvalContext: ApprovalContext,
    private readonly repository: ApplicationsRepository,
    private readonly connectionsService: ConnectionsService,
    private readonly spacesService: SpacesService,
  ) {}

  async describeRequest(
    personId: string,
    /** The signed part of the page's address. */
    signedRequest: string,
  ): Promise<ApprovalRequest> {
    const application =
      await this.readApplication(signedRequest);
    const spaces =
      await this.spacesService.listSpaces(personId);
    return {
      application: application.identity,
      spaces: spaces.map(({ id, name }) => ({ id, name })),
      existingConnections: await this.listSameApplication(
        personId,
        application,
      ),
    };
  }

  /** Returns the address that takes the person back. */
  async approve(
    personId: string,
    headers: Headers,
    approval: {
      signedRequest: string;
      spaces: SpaceAccess[];
      connectionId: string | null;
    },
  ): Promise<string> {
    const { signedRequest, spaces, connectionId } =
      approval;
    const application =
      await this.readApplication(signedRequest);
    if (connectionId) {
      await this.requireSameApplication(
        personId,
        application,
        connectionId,
      );
    }
    await this.repository.markAsUsed(application.clientId);
    return this.connectionsService.connectAssistant(
      personId,
      {
        clientId: application.clientId,
        label: application.identity.name,
        spaces,
        connectionId,
      },
      (approvedConnectionId) =>
        this.approvalContext.runWithConnection(
          approvedConnectionId,
          () =>
            this.answerRequest(
              headers,
              signedRequest,
              true,
            ),
        ),
    );
  }

  async decline(
    headers: Headers,
    signedRequest: string,
  ): Promise<string> {
    await this.readApplication(signedRequest);
    return this.answerRequest(
      headers,
      signedRequest,
      false,
    );
  }

  private async answerRequest(
    headers: Headers,
    signedRequest: string,
    isAccepted: boolean,
  ): Promise<string> {
    try {
      const answer =
        await this.authentication.api.oauth2Consent({
          headers,
          body: {
            accept: isAccepted,
            oauth_query: signedRequest,
          },
        });
      return answer.url;
    } catch (error) {
      if (error instanceof APIError) {
        throw createExpiredRequestError();
      }
      throw error;
    }
  }

  private async readApplication(
    signedRequest: string,
  ): Promise<RequestingApplication> {
    const isGenuine = await verifyOAuthQueryParams(
      signedRequest,
      this.authenticationSecret,
    );
    const parameters = new URLSearchParams(signedRequest);
    const clientId = parameters.get("client_id");
    const redirectAddress = parameters.get("redirect_uri");
    if (!isGenuine || !clientId || !redirectAddress) {
      throw createExpiredRequestError();
    }

    const [application] =
      await this.repository.listByClientIds([clientId]);
    if (!application) {
      throw new ApplicationError(
        "not_found",
        "The app that asked for access isn't registered any more. Start again from your assistant.",
      );
    }
    return {
      clientId,
      identity: identifyApplication(
        application.name,
        redirectAddress,
      ),
    };
  }

  /**
   * Connections of the app that is asking. Some apps register
   * again every time. Then all addresses that people return
   * to have to be the same assistant's.
   */
  private async listSameApplication(
    personId: string,
    { clientId, identity }: RequestingApplication,
  ): Promise<Connection[]> {
    const connections =
      await this.connectionsService.listConnections(
        personId,
      );
    const applications =
      await this.repository.listByClientIds(
        connections.flatMap(
          (connection) => connection.clientId ?? [],
        ),
      );
    const sameApplications = applications.filter(
      ({ name, redirectAddresses }) =>
        redirectAddresses.every(
          (address) =>
            identifyApplication(name, address).key ===
            identity.key,
        ),
    );
    const sameClientIds = new Set([
      clientId,
      ...sameApplications.map((same) => same.clientId),
    ]);
    return connections.filter(
      (connection) =>
        connection.clientId !== null &&
        sameClientIds.has(connection.clientId),
    );
  }

  private async requireSameApplication(
    personId: string,
    application: RequestingApplication,
    connectionId: string,
  ): Promise<void> {
    const connections = await this.listSameApplication(
      personId,
      application,
    );
    if (
      connections.every(({ id }) => id !== connectionId)
    ) {
      throw new ApplicationError(
        "not_found",
        "This connection isn't there any more.",
      );
    }
  }
}

function createExpiredRequestError(): ApplicationError {
  return new ApplicationError(
    "invalid_request",
    "This request has expired. Start again from your assistant.",
  );
}
