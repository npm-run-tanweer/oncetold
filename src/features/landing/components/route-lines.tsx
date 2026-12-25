import { combineClassNames } from "@/components/helpers/combine-class-names";

import {
  ROUTE_HEIGHT,
  ROUTE_WIDTH,
} from "../helpers/draw-route";

export interface RouteLine {
  path: string;
  isLit: boolean;
}

/** Lines between two columns. A fact lights them up. */
export function RouteLines({
  lines,
}: {
  lines: RouteLine[];
}) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${ROUTE_WIDTH} ${ROUTE_HEIGHT}`}
      className="hidden h-full w-full fill-none lg:block"
      strokeWidth={1.5}
    >
      {lines.map(({ path }) => (
        <path
          key={path}
          d={path}
          className="stroke-border"
        />
      ))}
      {lines.map(({ path, isLit }) => (
        <path
          key={path}
          d={path}
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={isLit ? 0 : 1}
          className={combineClassNames(
            "stroke-accent",
            isLit
              ? "transition-[stroke-dashoffset] duration-700 ease-in-out"
              : "opacity-0",
          )}
        />
      ))}
    </svg>
  );
}
