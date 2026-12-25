import type { IconComponent } from "runeicons-react";

import { combineClassNames } from "@/components/helpers/combine-class-names";

/**
 * Shows a Rune icon in the colour of the text around it.
 * It is decoration, so screen readers skip it.
 */
export function Icon({
  of: IconShape,
  size = 18,
  className,
}: {
  of: IconComponent;
  size?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={combineClassNames(
        "inline-flex shrink-0",
        className,
      )}
    >
      <IconShape size={size} />
    </span>
  );
}
