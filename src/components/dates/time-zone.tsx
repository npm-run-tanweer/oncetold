"use client";

import {
  createContext,
  type ReactNode,
  useContext,
} from "react";

const TimeZoneContext = createContext("UTC");

export function TimeZoneProvider({
  timeZone,
  children,
}: {
  timeZone: string;
  children: ReactNode;
}) {
  return (
    <TimeZoneContext value={timeZone}>
      {children}
    </TimeZoneContext>
  );
}

/** The time zone the person sees dates in. */
export function useTimeZone(): string {
  return useContext(TimeZoneContext);
}
