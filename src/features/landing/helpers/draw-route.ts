/** The size of a line's box. 16 of its units are 1rem. */
export const ROUTE_WIDTH = 96;
export const ROUTE_HEIGHT = 576;

const LARGEST_BEND = 18;

/**
 * A line from the left edge to the right edge of the box.
 * It turns twice, with a quarter of a ring in each corner.
 */
export function drawRoute(
  from: number,
  to: number,
): string {
  const middle = ROUTE_WIDTH / 2;
  const bend = Math.min(
    LARGEST_BEND,
    Math.abs(to - from) / 2,
  );
  if (bend < 1) return `M0 ${from}H${ROUTE_WIDTH}`;
  const down = to > from ? 1 : -1;
  const first = down > 0 ? 1 : 0;
  const second = down > 0 ? 0 : 1;
  return [
    `M0 ${from}`,
    `H${middle - bend}`,
    `A${bend} ${bend} 0 0 ${first} ${middle} ${from + bend * down}`,
    `V${to - bend * down}`,
    `A${bend} ${bend} 0 0 ${second} ${middle + bend} ${to}`,
    `H${ROUTE_WIDTH}`,
  ].join("");
}

/** The middle of one of several equal boxes in a column. */
export function findCentre(
  position: number,
  {
    count,
    gap,
    top = 0,
  }: { count: number; gap: number; top?: number },
): number {
  const height =
    (ROUTE_HEIGHT - top - gap * (count - 1)) / count;
  return top + position * (height + gap) + height / 2;
}
