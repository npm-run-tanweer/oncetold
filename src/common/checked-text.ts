import type { SecretDetectionService } from "@/modules/secrets/services/secret-detection.service";

import { ApplicationError } from "./application-error";
import {
  cleanText,
  countCharacters,
} from "./text/clean-text";

interface CheckedTextOptions {
  /** How messages name the text, for example "A name". */
  subject: string;
  maximumCharacters: number;
  isOptional?: boolean;
}

/**
 * Cleans a name, a description or a label, and refuses it
 * when it is empty, too long or contains a secret.
 * Assistants read these too, so they get the same care as
 * facts.
 */
export async function readCheckedText(
  text: string,
  secretDetection: SecretDetectionService,
  {
    subject,
    maximumCharacters,
    isOptional = false,
  }: CheckedTextOptions,
): Promise<string> {
  const cleanedText = cleanText(text);
  if (!cleanedText && !isOptional) {
    throw new ApplicationError(
      "invalid_request",
      `${subject} can't be empty.`,
    );
  }
  if (countCharacters(cleanedText) > maximumCharacters) {
    throw new ApplicationError(
      "invalid_request",
      `${subject} can have up to ${maximumCharacters} characters.`,
    );
  }
  const refusal =
    await secretDetection.describeRefusal(cleanedText);
  if (refusal) {
    throw new ApplicationError("invalid_request", refusal);
  }
  return cleanedText;
}
