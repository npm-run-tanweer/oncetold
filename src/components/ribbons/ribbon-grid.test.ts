import { expect, test } from "vitest";

import {
  createTiles,
  findExit,
  findNext,
  type Side,
} from "./ribbon-grid";

const SIDES: Side[] = ["top", "right", "bottom", "left"];

test("a ribbon can be followed in both directions", () => {
  for (const tile of createTiles(6, 4)) {
    for (const entry of SIDES) {
      const exit = findExit(tile, entry);
      expect(exit).not.toBe(entry);
      expect(findExit(tile, exit)).toBe(entry);
    }
  }
});

test("a turned tile leads somewhere else", () => {
  const [tile] = createTiles(1, 1);
  if (!tile) throw new Error("There is no tile.");
  const before = findExit(tile, "top");
  tile.turns += 1;
  expect(findExit(tile, "top")).not.toBe(before);
});

test("the next tile is entered from the other side", () => {
  expect(findNext({ column: 2, row: 3 }, "right")).toEqual({
    column: 3,
    row: 3,
    entry: "left",
  });
});
