/** What the sign-in page can offer. */
export interface SignInMethods {
  hasGoogle: boolean;
  hasEmailCode: boolean;
  /** Without an email server, codes are printed. */
  isCodeInTerminal: boolean;
}
