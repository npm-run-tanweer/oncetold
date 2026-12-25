"use client";

import { useSyncExternalStore } from "react";

const stopListening = () => {};
const subscribe = () => stopListening;

/**
 * False on the server and while the page starts, so that
 * both draw the same thing at first.
 */
export function useIsMounted(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
