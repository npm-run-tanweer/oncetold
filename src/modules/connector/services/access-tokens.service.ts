import {
  type AuthInfo,
  OAuthError,
  OAuthErrorCode,
  type OAuthTokenVerifier,
} from "@modelcontextprotocol/server";
import {
  createLocalJWKSet,
  errors,
  type JWTPayload,
  type JWTVerifyGetKey,
  jwtVerify,
} from "jose";

import { CONNECTION_CLAIM } from "@/modules/authentication/domain/authentication.constants";
import type { Authentication } from "@/modules/authentication/services/create-authentication";
import type { ConnectionsService } from "@/modules/connections/services/connections.service";

/** Checks the access that an assistant sends along. */
export class AccessTokensService implements OAuthTokenVerifier {
  private signingKeys: JWTVerifyGetKey | null = null;

  constructor(
    private readonly authentication: Authentication,
    private readonly connectionsService: ConnectionsService,
    private readonly addresses: {
      issuer: string;
      connector: string;
    },
  ) {}

  async verifyAccessToken(
    token: string,
  ): Promise<AuthInfo> {
    const payload = await this.readPayload(token);
    const connectionId = payload[CONNECTION_CLAIM];
    const clientId = readText(payload.azp);
    if (
      typeof connectionId !== "string" ||
      !(await this.connectionsService.isConnected(
        connectionId,
        clientId,
      ))
    ) {
      throw createInvalidTokenError(
        "This assistant is no longer connected.",
      );
    }
    return {
      token,
      clientId,
      scopes: readText(payload.scope).split(" "),
      expiresAt: payload.exp,
      resource: new URL(this.addresses.connector),
      extra: { connectionId },
    };
  }

  private async readPayload(
    token: string,
  ): Promise<JWTPayload> {
    try {
      const { payload } = await jwtVerify(
        token,
        this.findSigningKey,
        {
          issuer: this.addresses.issuer,
          audience: this.addresses.connector,
          requiredClaims: ["exp"],
        },
      );
      return payload;
    } catch (error) {
      if (error instanceof errors.JOSEError) {
        throw createInvalidTokenError(
          "This access has expired or isn't valid here.",
        );
      }
      throw error;
    }
  }

  private readonly findSigningKey: JWTVerifyGetKey = async (
    header,
    token,
  ) => {
    this.signingKeys ??= await this.loadSigningKeys();
    try {
      return await this.signingKeys(header, token);
    } catch (error) {
      if (!(error instanceof errors.JWKSNoMatchingKey)) {
        throw error;
      }
      // The sign-in library has made a new key since.
      this.signingKeys = await this.loadSigningKeys();
      return this.signingKeys(header, token);
    }
  };

  private async loadSigningKeys(): Promise<JWTVerifyGetKey> {
    return createLocalJWKSet(
      await this.authentication.api.getJwks(),
    );
  }
}

function readText(claim: unknown): string {
  return typeof claim === "string" ? claim : "";
}

function createInvalidTokenError(
  message: string,
): OAuthError {
  return new OAuthError(
    OAuthErrorCode.InvalidToken,
    message,
  );
}
