"use client";

import type { IconInput } from "morphicons";
import { MorphIcon } from "morphicons/react";

/**
 * An icon that turns into another one when its button
 * changes state, such as copy into a tick.
 */
export function ChangingIcon({
  icon,
  size = 18,
}: {
  icon: IconInput;
  size?: number;
}) {
  return (
    <MorphIcon
      icon={icon}
      size={size}
      strokeWidth={2}
      spring="snappy"
      reducedMotion="user"
    />
  );
}
