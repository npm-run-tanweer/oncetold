"use client";

import {
  createContext,
  type ReactNode,
  useContext,
} from "react";

const SignedInContext = createContext(false);

/** Tells public website components whether a session is active. */
export function SignedInProvider({
  isSignedIn,
  children,
}: {
  isSignedIn: boolean;
  children: ReactNode;
}) {
  return (
    <SignedInContext value={isSignedIn}>
      {children}
    </SignedInContext>
  );
}

export function useIsSignedIn(): boolean {
  return useContext(SignedInContext);
}
