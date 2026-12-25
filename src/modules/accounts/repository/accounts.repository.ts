import type { Pool } from "pg";

/** A person's own record in the sign-in tables. */
export class AccountsRepository {
  constructor(private readonly signInPool: Pool) {}

  async setTimeZone(
    personId: string,
    timeZone: string,
  ): Promise<void> {
    await this.signInPool.query(
      `update auth."user"
          set time_zone = $2, "updatedAt" = now()
        where id = $1`,
      [personId, timeZone],
    );
  }

  /** The database removes everything else they own. */
  async remove(
    personId: string,
    email: string,
  ): Promise<void> {
    // Codes sent by email are kept as "sign-in-otp-" and
    // the address.
    await this.signInPool.query(
      `delete from auth.verification
        where right(identifier, char_length($1)) = $1`,
      [`-otp-${email}`],
    );
    await this.signInPool.query(
      'delete from auth."user" where id = $1',
      [personId],
    );
  }
}
