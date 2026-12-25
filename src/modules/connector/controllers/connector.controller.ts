import {
  createMcpHandler,
  getOAuthProtectedResourceMetadataUrl,
  type McpHttpHandler,
  ProtocolErrorCode,
  requireBearerAuth,
} from "@modelcontextprotocol/server";
import type { Context } from "hono";
import type { RequestIdVariables } from "hono/request-id";

import { limits } from "@/configuration/limits";
import { product } from "@/configuration/product";
import {
  CONNECTOR_SCOPE,
  CONNECTOR_SCOPES,
} from "@/modules/authentication/domain/authentication.constants";
import { writeLog } from "@/server/logging/write-log";

import { SERVICE_UNAVAILABLE } from "../domain/tool-texts";
import type { AccessTokensService } from "../services/access-tokens.service";
import type { ConnectorService } from "../services/connector.service";

const FIRST_SERVER_ERROR = 500;

/** The address that every assistant connects to. */
export class ConnectorController {
  private readonly checkAccess: ReturnType<
    typeof requireBearerAuth
  >;
  private readonly handler: McpHttpHandler;

  constructor(
    connectorService: ConnectorService,
    accessTokensService: AccessTokensService,
    private readonly addresses: {
      issuer: string;
      connector: string;
    },
  ) {
    const connectorUrl = new URL(addresses.connector);
    this.checkAccess = requireBearerAuth({
      verifier: accessTokensService,
      requiredScopes: [CONNECTOR_SCOPE],
      expectedResource: connectorUrl,
      resourceMetadataUrl:
        getOAuthProtectedResourceMetadataUrl(connectorUrl),
    });
    this.handler = createMcpHandler(
      ({ authInfo }) =>
        connectorService.createServer({
          connectionId: String(
            authInfo?.extra?.connectionId,
          ),
          requestId: String(authInfo?.extra?.requestId),
        }),
      {
        maxRequestBodySize: limits.requestBytes,
        // The tools never change, so there is nothing that
        // an assistant could wait to hear about.
        maxSubscriptions: 0,
        onerror: (error) => {
          writeLog("warning", "connector_request_refused", {
            errorName: error.name,
          });
        },
      },
    );
  }

  readonly answer = async (
    context: Context<{ Variables: RequestIdVariables }>,
  ): Promise<Response> => {
    const request = context.req.raw;
    const access = await this.checkAccess(request);
    if (access instanceof Response) {
      if (access.status < FIRST_SERVER_ERROR) return access;
      writeLog("error", "access_check_failed", {
        requestId: context.get("requestId"),
      });
      return createUnavailableAnswer();
    }

    return this.handler.fetch(request, {
      authInfo: {
        ...access,
        extra: {
          ...access.extra,
          requestId: context.get("requestId"),
        },
      },
    });
  };

  /** Tells an assistant where people sign in. */
  readonly describeResource = (
    context: Context,
  ): Response => {
    context.header("Access-Control-Allow-Origin", "*");
    return context.json({
      resource: this.addresses.connector,
      resource_name: product.name,
      authorization_servers: [this.addresses.issuer],
      scopes_supported: CONNECTOR_SCOPES,
      bearer_methods_supported: ["header"],
    });
  };
}

/** For when not even the sign-in can be checked. */
function createUnavailableAnswer(): Response {
  return Response.json(
    {
      jsonrpc: "2.0",
      id: null,
      error: {
        code: ProtocolErrorCode.InternalError,
        message: SERVICE_UNAVAILABLE,
      },
    },
    { status: 503 },
  );
}
