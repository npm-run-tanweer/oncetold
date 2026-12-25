const SECOND = 1;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** How long things last, in seconds. */
export const durations = {
  signInCode: 10 * MINUTE,
  websiteSession: 30 * DAY,
  websiteSessionRenewal: DAY,
  /** How recent a sign-in has to be for risky actions. */
  freshSignIn: 10 * MINUTE,
  /** Time to sign in and pick spaces for an assistant. */
  approvalRequest: 30 * MINUTE,
  accessToken: HOUR,
  refreshToken: 90 * DAY,
  /** How long one key signs access tokens. */
  signingKey: 60 * DAY,
  /** How long an app's description may be out of reach. */
  applicationWithoutDescription: DAY,
  /** Lets an app repeat a renewal after a lost answer. */
  refreshTokenRepeat: MINUTE,
  /** How long a request waits for the database. */
  databaseConnection: 5 * SECOND,
  databaseLock: 5 * SECOND,
  databaseStatement: 10 * SECOND,
  /** How often we look whether the service is up. */
  uptimeCheck: 20 * SECOND,
  /** How long the status page may show the same answer. */
  statusAnswer: 20 * SECOND,
  oneMinute: MINUTE,
  oneHour: HOUR,
  oneDay: DAY,
} as const;

export const SIGN_IN_CODE_LENGTH = 6;
export const SIGN_IN_CODE_ATTEMPTS = 3;
