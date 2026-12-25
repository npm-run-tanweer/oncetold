"use client";

import {
  createContext,
  type ReactNode,
  useContext,
} from "react";

import type { ServiceDetails } from "@/configuration/environment";

const ServiceDetailsContext =
  createContext<ServiceDetails | null>(null);

/** Tells every page where this copy of the service runs. */
export function ServiceDetailsProvider({
  details,
  children,
}: {
  details: ServiceDetails;
  children: ReactNode;
}) {
  return (
    <ServiceDetailsContext value={details}>
      {children}
    </ServiceDetailsContext>
  );
}

export function useServiceDetails(): ServiceDetails {
  const details = useContext(ServiceDetailsContext);
  if (!details) {
    throw new Error(
      "There is no ServiceDetailsProvider here.",
    );
  }
  return details;
}
