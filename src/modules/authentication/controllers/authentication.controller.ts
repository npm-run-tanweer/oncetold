import { oauthProviderAuthServerMetadata } from "@better-auth/oauth-provider";
import type { Context } from "hono";

import { servicePaths } from "@/configuration/service-paths";

import { AUTHORIZATION_PATH } from "../domain/authentication.constants";
import type { Authentication } from "../services/create-authentication";

export class AuthenticationController {
  private readonly readMetadata: (
    request: Request,
  ) => Promise<Response>;

  constructor(
    private readonly authentication: Authentication,
    private readonly connectorUrl: string,
  ) {
    this.readMetadata =
      oauthProviderAuthServerMetadata(authentication);
  }

  /** Everything about signing in is the library's work. */
  readonly answer = (context: Context): Promise<Response> =>
    this.authentication.handler(
      this.nameConnector(context.req.raw),
    );

  /** Tells an assistant how to ask for access. */
  readonly describeServer = async (
    context: Context,
  ): Promise<Response> => {
    const response = await this.readMetadata(
      context.req.raw,
    );
    const metadata = (await response.json()) as Record<
      string,
      unknown
    >;
    // Our connector takes plain access tokens only.
    delete metadata.dpop_signing_alg_values_supported;
    context.header("Access-Control-Allow-Origin", "*");
    return context.json(metadata);
  };

  /**
   * Older assistants don't say which address they want
   * access for. It can only be our connector.
   */
  private nameConnector(request: Request): Request {
    const url = new URL(request.url);
    if (
      url.pathname !==
        `${servicePaths.authentication}${AUTHORIZATION_PATH}` ||
      url.searchParams.has("resource")
    ) {
      return request;
    }
    url.searchParams.set("resource", this.connectorUrl);
    return new Request(url, request);
  }
}
