import { authenticationClient } from "../requests/authentication-client";

/** Remembers this browser's sign-in, to end it later. */
export async function readSignInToken(): Promise<
  string | null
> {
  const { data } = await authenticationClient.getSession();
  return data?.session.token ?? null;
}

/** Ends the sign-in that a newer one has replaced. */
export async function endSignIn(
  token: string,
): Promise<void> {
  await authenticationClient.revokeSession({ token });
}
