import { durations } from "@/configuration/durations";
import { limits } from "@/configuration/limits";

type LimitedUse =
  | "calls"
  | "factChanges"
  | "codesForVisitor"
  | "codesForEmail"
  | "codeTries"
  | "newApplications";

interface UseLimit {
  maximumCount: number;
  seconds: number;
}

const USE_LIMITS: Record<LimitedUse, UseLimit> = {
  calls: {
    maximumCount: limits.callsPerMinute,
    seconds: durations.oneMinute,
  },
  factChanges: {
    maximumCount: limits.factChangesPerHour,
    seconds: durations.oneHour,
  },
  codesForVisitor: {
    maximumCount: limits.signInCodesPerVisitor,
    seconds: durations.oneHour,
  },
  codesForEmail: {
    maximumCount: limits.signInCodesPerEmail,
    seconds: durations.oneHour,
  },
  codeTries: {
    maximumCount: limits.signInCodeTries,
    seconds: durations.oneHour,
  },
  newApplications: {
    maximumCount: limits.newApplicationsPerMinute,
    seconds: durations.oneMinute,
  },
};

interface UsageWindow {
  endsAt: number;
  usedCount: number;
}

/**
 * Counts what one user does, in memory. A user is a
 * connection, or an email address at sign-in. With several
 * instances of the service each one counts for itself, which
 * is close enough at this size.
 */
export class UsageLimitsService {
  private readonly windows = new Map<string, UsageWindow>();
  private nextCleanUpAt = 0;

  constructor(
    private readonly readClock: () => number = Date.now,
  ) {}

  /** Uses up part of a limit, or returns false. */
  isWithinLimit(
    use: LimitedUse,
    userKey: string,
    count = 1,
  ): boolean {
    const answer = this.takeFrom(
      `${use}:${userKey}`,
      USE_LIMITS[use],
      count,
    );
    return answer.isAllowed;
  }

  /** Gives the whole limit back. */
  reset(use: LimitedUse, userKey: string): void {
    this.windows.delete(`${use}:${userKey}`);
  }

  /**
   * A window starts with the first use and ends on time,
   * also for somebody who never stops asking.
   */
  takeFrom(
    key: string,
    { maximumCount, seconds }: UseLimit,
    count = 1,
  ): { isAllowed: boolean; secondsLeft: number } {
    const now = this.readClock();
    this.forgetOldWindows(now);
    let window = this.windows.get(key);
    if (!window || window.endsAt <= now) {
      window = {
        endsAt: now + seconds * 1000,
        usedCount: 0,
      };
      this.windows.set(key, window);
    }
    const isAllowed =
      window.usedCount + count <= maximumCount;
    if (isAllowed) window.usedCount += count;
    return {
      isAllowed,
      secondsLeft: Math.ceil((window.endsAt - now) / 1000),
    };
  }

  /** Looking at all of them each time would be slow. */
  private forgetOldWindows(now: number): void {
    if (now < this.nextCleanUpAt) return;
    this.nextCleanUpAt = now + durations.oneMinute * 1000;
    for (const [key, { endsAt }] of this.windows) {
      if (endsAt <= now) this.windows.delete(key);
    }
  }
}
