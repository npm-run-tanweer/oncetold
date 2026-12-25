import { oauthProviderClient } from "@better-auth/oauth-provider/client";
import { createAuthClient } from "better-auth/client";
import { emailOTPClient } from "better-auth/client/plugins";

import { servicePaths } from "@/configuration/service-paths";

/** Without a connection, the answer is an error as well. */
async function fetchOrExplain(
  input: string | URL | Request,
  options?: RequestInit,
): Promise<Response> {
  try {
    return await fetch(input, options);
  } catch {
    return Response.json(
      { code: "UNREACHABLE" },
      { status: 503 },
    );
  }
}

/** Signs people in and out from the browser. */
export const authenticationClient = createAuthClient({
  basePath: servicePaths.authentication,
  fetchOptions: { customFetchImpl: fetchOrExplain },
  plugins: [emailOTPClient(), oauthProviderClient()],
});
