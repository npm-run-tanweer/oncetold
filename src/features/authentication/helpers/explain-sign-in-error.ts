const EXPLANATIONS: Record<string, string> = {
  INVALID_OTP:
    "This code isn't right. Check the newest email.",
  OTP_EXPIRED: "This code is too old. Send a new one.",
  TOO_MANY_ATTEMPTS:
    "That was one try too many. Send a new code.",
  TOO_MANY_WRONG_CODES:
    "There were too many wrong codes. Try again in an hour.",
  TOO_MANY_CODES:
    "We have sent this address several codes. Use the newest one, or try again in an hour.",
  INVALID_EMAIL: "This doesn't look like an email address.",
  EMAIL_NOT_SENT:
    "We couldn't send the email. Check the address, or try again in a few minutes.",
  SIGN_UP_BY_INVITATION:
    "New accounts are by invitation for now.",
  UNREACHABLE:
    "We can't reach the server. Check your connection and try again.",
  /** Google's own word for a person who pressed Cancel. */
  access_denied:
    "You stopped at Google, so you aren't signed in yet.",
};

const TOO_MANY_REQUESTS = 429;

/** Puts the sign-in library's errors into plain words. */
export function explainSignInError(error: {
  code?: string | undefined;
  status?: number | undefined;
}): string {
  const { code = "" } = error;
  // The code can come from an address that anyone wrote.
  const explanation = Object.hasOwn(EXPLANATIONS, code)
    ? EXPLANATIONS[code]
    : undefined;
  if (explanation) return explanation;
  return error.status === TOO_MANY_REQUESTS
    ? "Too many tries. Wait a minute, then try again."
    : "That didn't work. Please try again.";
}
