import type { SecretKind } from "../types/secrets.types";

/** How a refusal names the secret, without repeating it. */
export const SECRET_NAMES: Record<SecretKind, string> = {
  access_key: "an access key",
  password: "a password",
  payment_card: "a payment card number",
  identity_number: "a government ID number",
};
