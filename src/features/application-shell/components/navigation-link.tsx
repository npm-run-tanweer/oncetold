"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";

/** A link of the side menu. It knows the current page. */
export function NavigationLink({
  address,
  children,
}: {
  address: string;
  children: ReactNode;
}) {
  const path = usePathname();
  const isCurrent =
    path === address || path.startsWith(`${address}/`);
  return (
    <Link
      href={address}
      aria-current={isCurrent ? "page" : undefined}
      className={combineClassNames(
        "flex min-h-9 items-center gap-2.5 rounded-md px-3 py-1.5 text-[0.9375rem] transition-colors duration-100 focus-visible:outline-offset-0",
        isCurrent
          ? "bg-background"
          : "text-muted-foreground hover:bg-panel-strong hover:text-foreground",
      )}
    >
      {children}
    </Link>
  );
}
