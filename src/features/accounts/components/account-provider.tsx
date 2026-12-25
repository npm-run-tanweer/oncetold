"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
} from "react";

import { TimeZoneProvider } from "@/components/dates/time-zone";
import type { Account } from "@/modules/accounts/types/accounts.types";

import { accountsRequests } from "../requests/accounts.requests";

const AccountContext = createContext<Account | null>(null);

/** Gives every page the person's account and time zone. */
export function AccountProvider({
  account,
  children,
}: {
  account: Account;
  children: ReactNode;
}) {
  useFirstTimeZone(account.timeZone);
  return (
    <AccountContext value={account}>
      <TimeZoneProvider
        timeZone={account.timeZone ?? readBrowserTimeZone()}
      >
        {children}
      </TimeZoneProvider>
    </AccountContext>
  );
}

export function useAccount(): Account {
  const account = useContext(AccountContext);
  if (!account) {
    throw new Error("There is no AccountProvider here.");
  }
  return account;
}

/**
 * Assistants see dates in the person's time zone too, so
 * the first visit stores the one of the browser.
 */
function useFirstTimeZone(timeZone: string | null): void {
  const router = useRouter();
  useEffect(() => {
    if (timeZone !== null) return;
    void accountsRequests
      .setTimeZone(readBrowserTimeZone())
      .then(() => router.refresh());
  }, [timeZone, router]);
}

function readBrowserTimeZone(): string {
  return new Intl.DateTimeFormat().resolvedOptions()
    .timeZone;
}
