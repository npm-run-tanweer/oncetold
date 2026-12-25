"use client";

import { Moon, Sun } from "lucide";
import { useTheme } from "next-themes";

import { ChangingIcon } from "@/components/icons/changing-icon";
import { useIsMounted } from "@/components/hooks/use-is-mounted";
import { Button } from "@/components/user-interface/button";

/** Turns the page from light to dark and back. */
export function ThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme();
  const isMounted = useIsMounted();
  const isDark = isMounted && resolvedTheme === "dark";
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={
        isDark ? "Use light colours" : "Use dark colours"
      }
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      <ChangingIcon icon={isDark ? Moon : Sun} size={20} />
    </Button>
  );
}
