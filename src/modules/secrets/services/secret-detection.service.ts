import { lintSource } from "@secretlint/core";
import { presetRecommend } from "@secretlint/core/builtin";

import { containsAccessKey } from "../domain/access-keys";
import { containsIdentityNumber } from "../domain/identity-numbers";
import { containsPassword } from "../domain/password-phrases";
import { containsPaymentCard } from "../domain/payment-cards";
import { SECRET_NAMES } from "../domain/secret-names";
import type { SecretKind } from "../types/secrets.types";

const KNOWN_KEY_FORMATS = {
  config: {
    rules: [
      {
        id: "@secretlint/secretlint-rule-preset-recommend",
        rule: presetRecommend,
      },
    ],
  },
};

/** Keeps passwords, keys and ID numbers out of storage. */
export class SecretDetectionService {
  async findSecret(
    text: string,
  ): Promise<SecretKind | null> {
    if (containsPassword(text)) return "password";
    if (containsPaymentCard(text)) return "payment_card";
    if (containsIdentityNumber(text)) {
      return "identity_number";
    }
    if (
      containsAccessKey(text) ||
      (await this.containsKnownKeyFormat(text))
    ) {
      return "access_key";
    }
    return null;
  }

  /** Says why a text is refused, or returns null. */
  async describeRefusal(
    text: string,
  ): Promise<string | null> {
    const kind = await this.findSecret(text);
    return kind
      ? `It looks like it contains ${SECRET_NAMES[kind]}, and secrets can't be stored here.`
      : null;
  }

  private async containsKnownKeyFormat(
    text: string,
  ): Promise<boolean> {
    const result = await lintSource({
      source: {
        filePath: "text.txt",
        content: text,
        contentType: "text",
      },
      options: KNOWN_KEY_FORMATS,
    });
    return result.messages.length > 0;
  }
}
