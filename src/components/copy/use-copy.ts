"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

const TIME_TO_NOTICE = 1800;

export function useCopy(): {
  isCopied: boolean;
  copy: (text: string) => Promise<void>;
} {
  const [copiedAt, setCopiedAt] = useState(0);

  useEffect(() => {
    if (copiedAt === 0) return;
    const timer = setTimeout(
      () => setCopiedAt(0),
      TIME_TO_NOTICE,
    );
    return () => clearTimeout(timer);
  }, [copiedAt]);

  return {
    isCopied: copiedAt > 0,
    copy: async (text) => {
      try {
        await navigator.clipboard.writeText(text);
        setCopiedAt(Date.now());
      } catch {
        toast.error(
          "Your browser didn't allow copying. Select the text and copy it by hand.",
        );
      }
    },
  };
}
