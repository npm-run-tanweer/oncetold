import { expect, it } from "vitest";

import { UsageLimitsService } from "./services/usage-limits.service";

it("counts each connection for itself and starts again", () => {
  let now = 0;
  const service = new UsageLimitsService(() => now);
  const useAll = (connectionId: string) =>
    service.isWithinLimit("calls", connectionId, 60);

  expect(useAll("c_one")).toBe(true);
  expect(service.isWithinLimit("calls", "c_one")).toBe(
    false,
  );
  expect(
    service.isWithinLimit("factChanges", "c_one"),
  ).toBe(true);
  expect(useAll("c_two")).toBe(true);

  now = 60_000;
  expect(service.isWithinLimit("calls", "c_one")).toBe(
    true,
  );
});

it("starts again on time for somebody who never pauses", () => {
  let now = 0;
  const service = new UsageLimitsService(() => now);
  const refusedAt: number[] = [];
  for (; now < 180_000; now += 500) {
    if (!service.isWithinLimit("calls", "c_one")) {
      refusedAt.push(now);
    }
  }
  // Two calls a second use up each minute's sixty in half
  // of it. The next minute starts fresh.
  expect(refusedAt[0]).toBe(30_000);
  expect(refusedAt).toHaveLength(180);
});

it("refuses a call that would go over, and counts nothing", () => {
  const service = new UsageLimitsService(() => 0);
  service.isWithinLimit("factChanges", "c_one", 95);
  expect(
    service.isWithinLimit("factChanges", "c_one", 10),
  ).toBe(false);
  expect(
    service.isWithinLimit("factChanges", "c_one", 5),
  ).toBe(true);
});
