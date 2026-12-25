import { passesVerhoeffCheck } from "../helpers/verhoeff-check";
import { LINK, PURPOSE } from "./sentence-parts";

/** "SSN 536904399" */
const NAMED_SOCIAL_SECURITY_NUMBER =
  /(?<!\p{L})(?:ssn|social security)[^\p{Nd}]{0,16}\p{Nd}{9}(?!\p{Nd})/iu;

/** "Passport number is Z1234567" */
const PASSPORT_NUMBER = new RegExp(
  String.raw`(?<!\p{L})passport(?:\s+(?:number|no\.?))?${PURPOSE}(?:${LINK}|\s+)#?\p{L}{0,2}\p{Nd}{6,9}(?![\p{L}\p{Nd}])`,
  "iu",
);

/**
 * One check for each country the product launches in. The
 * product owner decides on the countries, so add them here.
 */
const IDENTITY_NUMBER_CHECKS: Record<
  string,
  (text: string) => boolean
> = {
  indiaAadhaar: (text) =>
    [
      ...text.matchAll(
        /(?<![\p{L}\p{Nd}-])[2-9]\d{3}([ -]?)\d{4}\1\d{4}(?![\p{L}\p{Nd}-])/gu,
      ),
    ].some(([match]) =>
      passesVerhoeffCheck(match.replaceAll(/[ -]/g, "")),
    ),
  indiaPermanentAccountNumber: (text) =>
    /(?<![\p{L}\p{Nd}])[A-Z]{3}[ABCFGHJLPT][A-Z]\d{4}[A-Z](?![\p{L}\p{Nd}])/u.test(
      text,
    ),
  unitedStatesSocialSecurity: (text) =>
    /(?<![\p{L}\p{Nd}-])(?!000|666|9)\d{3}-(?!00)\d{2}-(?!0000)\d{4}(?![\p{L}\p{Nd}-])/u.test(
      text,
    ) || NAMED_SOCIAL_SECURITY_NUMBER.test(text),
  passport: (text) => PASSPORT_NUMBER.test(text),
};

export function containsIdentityNumber(
  text: string,
): boolean {
  return Object.values(IDENTITY_NUMBER_CHECKS).some(
    (containsNumber) => containsNumber(text),
  );
}
