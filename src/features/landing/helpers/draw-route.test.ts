import { expect, test } from "vitest";

import { drawRoute, findCentre } from "./draw-route";

test("a line turns twice, down or up", () => {
  expect(drawRoute(40, 200)).toBe(
    "M0 40H30A18 18 0 0 1 48 58V182A18 18 0 0 0 66 200H96",
  );
  expect(drawRoute(200, 40)).toBe(
    "M0 200H30A18 18 0 0 0 48 182V58A18 18 0 0 1 66 40H96",
  );
});

test("a line without a difference in height is straight", () => {
  expect(drawRoute(80, 80)).toBe("M0 80H96");
});

test("boxes in a column share its height", () => {
  expect(findCentre(0, { count: 4, gap: 0 })).toBe(72);
  expect(findCentre(4, { count: 5, gap: 24 })).toBe(528);
});
