/**
 * The pattern behind the website: a grid of tiles, each
 * with two quarters of a ring, like the ones in our logo.
 * However a tile is turned, its quarters meet those of its
 * neighbours, so together they form long ribbons.
 */
export type Side = "top" | "right" | "bottom" | "left";

export interface Direction {
  across: number;
  down: number;
}

export const DIRECTIONS: Record<Side, Direction> = {
  top: { across: 0, down: -1 },
  right: { across: 1, down: 0 },
  bottom: { across: 0, down: 1 },
  left: { across: -1, down: 0 },
};

/** Which sides a ribbon joins, in the two positions. */
const JOINED: readonly Record<Side, Side>[] = [
  {
    top: "left",
    left: "top",
    right: "bottom",
    bottom: "right",
  },
  {
    top: "right",
    right: "top",
    left: "bottom",
    bottom: "left",
  },
];

const OPPOSITE: Record<Side, Side> = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
};

export interface Tile {
  column: number;
  row: number;
  /** In quarter turns, and only ever growing. */
  turns: number;
  /** What is drawn. It follows the turns. */
  shownTurns: number;
  /** From 0, at rest, to 1, just touched. */
  light: number;
  /** Something to read is on top of this tile. */
  isHidden: boolean;
}

export function createTiles(
  columns: number,
  rows: number,
): Tile[] {
  return Array.from({ length: columns * rows }, (_, at) => {
    const column = at % columns;
    const row = Math.floor(at / columns);
    const turns = mix(column, row) % 2;
    return {
      column,
      row,
      turns,
      shownTurns: turns,
      light: 0,
      isHidden: false,
    };
  });
}

/** Mixed up, but the same on every visit. */
function mix(column: number, row: number): number {
  const seed = Math.sin(column * 127.1 + row * 311.7);
  return Math.floor(Math.abs(seed) * 43_758.5);
}

/** Where a ribbon leaves a tile that it enters at a side. */
export function findExit(tile: Tile, entry: Side): Side {
  const joined = JOINED[tile.turns % JOINED.length];
  return joined?.[entry] ?? OPPOSITE[entry];
}

/** The next tile's place, and the side it is entered at. */
export function findNext(
  { column, row }: Pick<Tile, "column" | "row">,
  exit: Side,
): { column: number; row: number; entry: Side } {
  const { across, down } = DIRECTIONS[exit];
  return {
    column: column + across,
    row: row + down,
    entry: OPPOSITE[exit],
  };
}
