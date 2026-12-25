import {
  type AuthorizationServerMetadata,
  Client,
  discoverOAuthServerInfo,
  exchangeAuthorization,
  type OAuthClientInformationFull,
  type OAuthTokens,
  refreshAuthorization,
  registerClient,
  startAuthorization,
  StreamableHTTPClientTransport,
} from "@modelcontextprotocol/client";

import type { SpaceAccess } from "@/modules/connections/types/connections.types";

import type { TestBrowser } from "./test-browser";

interface StartedApproval {
  codeVerifier: string;
  /** The signed part of the approval page's address. */
  signedRequest: string;
  /** The page the browser was sent to. */
  page: string;
}

/** The service in this process, or a running one. */
interface ReachableService {
  environment: { connectorUrl: string };
  application: {
    answer: (request: Request) => Promise<Response>;
  };
}

/**
 * An assistant that connects the way a real one does, with
 * the official client library.
 */
export class TestAssistant {
  tokens: OAuthTokens | null = null;
  private registration: OAuthClientInformationFull | null =
    null;
  private server: {
    address: string;
    metadata: AuthorizationServerMetadata;
  } | null = null;

  constructor(
    private readonly test: ReachableService,
    private readonly identity: {
      name: string;
      redirectAddress: string;
      /** Registered as well, but not used here. */
      otherRedirectAddresses?: string[];
    },
  ) {}

  /** Requests go straight to the server, not to a port. */
  readonly fetch = (
    address: string | URL,
    options?: RequestInit,
  ): Promise<Response> =>
    this.test.application.answer(
      new Request(address, options),
    );

  /** Finds our sign-in server and registers there. */
  async register(): Promise<void> {
    const found = await discoverOAuthServerInfo(
      this.test.environment.connectorUrl,
      { fetchFn: this.fetch },
    );
    if (!found.authorizationServerMetadata) {
      throw new Error("The sign-in server wasn't found.");
    }
    this.server = {
      address: found.authorizationServerUrl,
      metadata: found.authorizationServerMetadata,
    };
    this.registration = await registerClient(
      this.server.address,
      {
        metadata: this.server.metadata,
        clientMetadata: {
          client_name: this.identity.name,
          redirect_uris: [
            this.identity.redirectAddress,
            ...(this.identity.otherRedirectAddresses ?? []),
          ],
          grant_types: [
            "authorization_code",
            "refresh_token",
          ],
          response_types: ["code"],
          token_endpoint_auth_method: "none",
        },
        scope: "context offline_access",
        fetchFn: this.fetch,
      },
    );
  }

  /** The address that the person's browser has to open. */
  async createApprovalAddress({
    namesResource = true,
  } = {}): Promise<{
    authorizationUrl: URL;
    codeVerifier: string;
  }> {
    const { server, registration } = this.requireServer();
    return startAuthorization(server.address, {
      metadata: server.metadata,
      clientInformation: registration,
      redirectUrl: this.identity.redirectAddress,
      scope: "context offline_access",
      state: "the-assistant's-own-note",
      ...(namesResource && {
        resource: new URL(
          this.test.environment.connectorUrl,
        ),
      }),
    });
  }

  /** Sends the person's browser to our website. */
  async startApproval(
    browser: TestBrowser,
    options?: { namesResource?: boolean },
  ): Promise<StartedApproval> {
    const { authorizationUrl, codeVerifier } =
      await this.createApprovalAddress(options);
    const response = await browser.request(
      "GET",
      `${authorizationUrl.pathname}${authorizationUrl.search}`,
    );
    const page = readRedirect(response);
    return {
      codeVerifier,
      page: page.pathname,
      signedRequest: page.search.slice(1),
    };
  }

  /** Takes the code from the address and gets access. */
  async finishApproval(
    returnAddress: string,
    codeVerifier: string,
    { namesResource = true } = {},
  ): Promise<OAuthTokens> {
    const { server, registration } = this.requireServer();
    const url = new URL(returnAddress);
    this.tokens = await exchangeAuthorization(
      server.address,
      {
        metadata: server.metadata,
        clientInformation: registration,
        authorizationCode:
          url.searchParams.get("code") ?? "",
        iss: url.searchParams.get("iss") ?? undefined,
        codeVerifier,
        redirectUri: this.identity.redirectAddress,
        ...(namesResource && {
          resource: new URL(
            this.test.environment.connectorUrl,
          ),
        }),
        fetchFn: this.fetch,
      },
    );
    return this.tokens;
  }

  /** From start to finish, for tests about other things. */
  async connect(
    browser: TestBrowser,
    spaces: SpaceAccess[],
    connectionId: string | null = null,
  ): Promise<void> {
    await this.register();
    const { signedRequest, codeVerifier } =
      await this.startApproval(browser);
    const { returnAddress } = await browser.read<{
      returnAddress: string;
    }>("POST", "/api/approvals", {
      signedRequest,
      spaces,
      connectionId,
    });
    await this.finishApproval(returnAddress, codeVerifier);
  }

  async renew(
    refreshToken = this.tokens?.refresh_token ?? "",
  ): Promise<OAuthTokens> {
    const { server, registration } = this.requireServer();
    this.tokens = await refreshAuthorization(
      server.address,
      {
        metadata: server.metadata,
        clientInformation: registration,
        refreshToken,
        resource: new URL(
          this.test.environment.connectorUrl,
        ),
        fetchFn: this.fetch,
      },
    );
    return this.tokens;
  }

  /** Opens the connector with the access it has. */
  async openConnector(
    protocol: "legacy" | "modern" = "legacy",
  ): Promise<Client> {
    const client = new Client(
      { name: this.identity.name, version: "1.0.0" },
      {
        versionNegotiation: {
          mode:
            protocol === "legacy"
              ? "legacy"
              : { pin: "2026-07-28" },
        },
      },
    );
    await client.connect(
      new StreamableHTTPClientTransport(
        new URL(this.test.environment.connectorUrl),
        {
          fetch: this.fetch,
          requestInit: {
            headers: {
              Authorization: `Bearer ${this.tokens?.access_token}`,
            },
          },
        },
      ),
    );
    return client;
  }

  private requireServer() {
    if (!this.server || !this.registration) {
      throw new Error("Register the assistant first.");
    }
    return {
      server: this.server,
      registration: this.registration,
    };
  }
}

export function readRedirect(response: Response): URL {
  const location = response.headers.get("Location");
  if (!location) {
    throw new Error(
      `Expected a redirect, got ${response.status}.`,
    );
  }
  return new URL(location, "http://localhost:3000");
}

/** Reads what is inside an access token. */
export function readTokenClaims(
  token: string,
): Record<string, unknown> {
  return JSON.parse(
    Buffer.from(
      token.split(".", 2)[1] ?? "",
      "base64url",
    ).toString(),
  ) as Record<string, unknown>;
}
