import type { Pool } from "pg";

const TABLES_WITH_AN_END = [
  "session",
  "verification",
  "oauthRefreshToken",
  "oauthAccessToken",
  "oauthClientAssertion",
];

/** Clean-up in the tables of the sign-in library. */
export class SignInRecordsRepository {
  constructor(private readonly signInPool: Pool) {}

  async removeExpired(): Promise<void> {
    for (const table of TABLES_WITH_AN_END) {
      await this.signInPool.query(
        `delete from auth."${table}" where "expiresAt" < now()`,
      );
    }
    // Every renewal leaves a used token behind. They are
    // kept for a week to notice a stolen one.
    await this.signInPool.query(
      `delete from auth."oauthRefreshToken"
        where revoked < now() - interval '7 days'`,
    );
    // Anyone can register an app. One that nobody approved
    // within a week was only a try. Apps with an address
    // for a name register again by themselves.
    await this.signInPool.query(
      `delete from auth."oauthClient" application
        where "createdAt" < now() - interval '7 days'
          and ("updatedAt" is not distinct from "createdAt"
               or ("clientId" like 'https://%'
                   and "updatedAt" < now() - interval '7 days'))
          and not exists
              (select from auth."oauthConsent" approval
                where approval."clientId" = application."clientId")`,
    );
  }
}
