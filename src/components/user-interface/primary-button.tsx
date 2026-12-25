"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";

const SIZES = {
  small: "h-8 px-3.5 text-[0.8125rem] gap-1.5",
  default: "h-9 px-4 text-sm gap-2",
  large: "h-10 px-5 text-sm gap-2",
};

/** The website's primary action button. */
export function PrimaryButton({
  address,
  size = "default",
  className,
  onClick,
  children,
}: {
  address: string;
  size?: keyof typeof SIZES;
  className?: string;
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <Link
      href={address}
      onClick={onClick}
      className={combineClassNames(
        "group inline-flex shrink-0 items-center justify-center rounded-full bg-accent whitespace-nowrap text-accent-foreground transition-[background-color,transform] duration-150 select-none hover:bg-accent/90 active:scale-[0.98]",
        SIZES[size],
        className,
      )}
    >
      <span>{children}</span>
      <svg
        aria-hidden
        viewBox="0 0 16 16"
        fill="none"
        className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
      >
        <path
          d="M6 3.5L10.5 8L6 12.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </Link>
  );
}
