"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const ONE_MINUTE = 60_000;

/** Asks for the newest state while the page is open. */
export function StatusRefresh() {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) router.refresh();
    }, ONE_MINUTE);
    return () => clearInterval(timer);
  }, [router]);
  return null;
}
