"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";

import { createQueryClient } from "@/browser/create-query-client";
import { ServiceDetailsProvider } from "@/browser/service-details";
import { TooltipProvider } from "@/components/user-interface/tooltip";
import type { ServiceDetails } from "@/configuration/environment";
import { AccountProvider } from "@/features/accounts/components/account-provider";
import type { Account } from "@/modules/accounts/types/accounts.types";

/** What every page of the dashboard relies on. */
export function ApplicationProviders({
  account,
  serviceDetails,
  children,
}: {
  account: Account;
  serviceDetails: ServiceDetails;
  children: ReactNode;
}) {
  const [queryClient] = useState(createQueryClient);
  return (
    <QueryClientProvider client={queryClient}>
      <ServiceDetailsProvider details={serviceDetails}>
        <AccountProvider account={account}>
          <TooltipProvider delayDuration={400}>
            {children}
          </TooltipProvider>
        </AccountProvider>
      </ServiceDetailsProvider>
    </QueryClientProvider>
  );
}
