import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** Joins class names. A later one beats an earlier one. */
export function combineClassNames(
  ...classNames: ClassValue[]
): string {
  return twMerge(clsx(classNames));
}
