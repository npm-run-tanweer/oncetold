export const AUTHORIZATION_PATH = "/oauth2/authorize";
export const SEND_CODE_PATH =
  "/email-otp/send-verification-otp";
export const USE_CODE_PATH = "/sign-in/email-otp";

/**
 * The library answers at many more addresses. Only what the
 * website and the assistants use is open. Approving isn't
 * among them: that goes through our own page, which picks
 * the spaces in the same step.
 */
export const OPEN_PATHS = [
  SEND_CODE_PATH,
  USE_CODE_PATH,
  "/sign-in/social",
  "/callback/:provider",
  "/get-session",
  "/revoke-session",
  "/revoke-other-sessions",
  "/sign-out",

  AUTHORIZATION_PATH,
  "/oauth2/register",
  "/oauth2/token",
  "/oauth2/revoke",
  "/oauth2/introspect",
  "/jwks",
];

/** The one right an assistant asks for. */
export const CONNECTOR_SCOPE = "context";

/** With the second one, an assistant can renew. */
export const CONNECTOR_SCOPES = [
  CONNECTOR_SCOPE,
  "offline_access",
] as const;

/** Names the connection inside an access token. */
export const CONNECTION_CLAIM = "connection_id";
