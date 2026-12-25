import { DIRECTIONS, type Side } from "./ribbon-grid";

/** How thick a ribbon is, next to a tile. */
const THICKNESS = 0.25;
const QUARTER = Math.PI / 2;

/** Adds both quarters of a tile to the current path. */
export function traceTile(
  drawing: CanvasRenderingContext2D,
  {
    left,
    top,
    size,
    turns,
  }: {
    left: number;
    top: number;
    size: number;
    turns: number;
  },
): void {
  const half = size / 2;
  const angle = turns * QUARTER;
  const reach = half * Math.SQRT2;
  for (const start of [angle, angle + Math.PI]) {
    const corner = start + QUARTER * 2.5;
    const centreLeft =
      left + half + Math.cos(corner) * reach;
    const centreTop = top + half + Math.sin(corner) * reach;
    drawing.moveTo(
      centreLeft + Math.cos(start) * half,
      centreTop + Math.sin(start) * half,
    );
    drawing.arc(
      centreLeft,
      centreTop,
      half,
      start,
      start + QUARTER,
    );
  }
}

/** Adds the first part of one quarter, from side to side. */
export function traceQuarter(
  drawing: CanvasRenderingContext2D,
  {
    left,
    top,
    size,
    entry,
    exit,
    from,
    to,
  }: {
    left: number;
    top: number;
    size: number;
    entry: Side;
    exit: Side;
    /** Shares of the way from the entry to the exit. */
    from: number;
    to: number;
  },
): void {
  const half = size / 2;
  const first = DIRECTIONS[entry];
  const last = DIRECTIONS[exit];
  // The ring's centre is the corner between both sides.
  const centreLeft =
    left + half + (first.across + last.across) * half;
  const centreTop =
    top + half + (first.down + last.down) * half;
  const start = Math.atan2(-last.down, -last.across);
  const end = Math.atan2(-first.down, -first.across);
  const turn = Math.atan2(
    Math.sin(end - start),
    Math.cos(end - start),
  );
  const begin = start + turn * from;
  drawing.moveTo(
    centreLeft + Math.cos(begin) * half,
    centreTop + Math.sin(begin) * half,
  );
  drawing.arc(
    centreLeft,
    centreTop,
    half,
    begin,
    start + turn * to,
    turn < 0,
  );
}

export function strokeRibbons(
  drawing: CanvasRenderingContext2D,
  size: number,
  colour: string,
  opacity = 1,
): void {
  drawing.lineWidth = size * THICKNESS;
  drawing.strokeStyle = colour;
  drawing.globalAlpha = opacity;
  drawing.stroke();
  drawing.globalAlpha = 1;
}
