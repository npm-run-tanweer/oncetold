/** An empty list means that everyone may sign up. */
export function isEmailAllowedToSignUp(
  email: string,
  allowedEmails: string[],
): boolean {
  return (
    allowedEmails.length === 0 ||
    allowedEmails.includes(email.trim().toLowerCase())
  );
}
