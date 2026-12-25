import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";

import {
  createTestDatabase,
  type TestDatabase,
} from "@/test-support/test-database";

import { countUptime } from "./domain/count-uptime";
import { createServiceStatusModule } from "./service-status.module";

let database: TestDatabase;

beforeAll(async () => {
  database = await createTestDatabase();
});

afterAll(() => database.close());

beforeEach(async () => {
  await database.owner.query(
    "delete from content.uptime_minutes",
  );
});

/** Every minute of a time, except for the ones left out. */
async function addMinutes(
  start: string,
  gap = "false",
): Promise<void> {
  await database.owner.query(
    `insert into content.uptime_minutes
     select minute from generate_series(${start}, now(), interval '1 minute') as minute
      where not (${gap})
     on conflict do nothing`,
  );
}

function readStatus() {
  // A new module, so that no older answer is kept.
  return createServiceStatusModule(
    database,
  ).serviceStatusService.readStatus();
}

const TODAY = "date_trunc('day', now(), 'UTC')";

describe("the uptime record", () => {
  it("is empty before the first minute", async () => {
    await expect(readStatus()).resolves.toMatchObject({
      isWorking: true,
      days: [],
    });
  });

  it("records a minute once, however often it is asked", async () => {
    const { serviceStatusService } =
      createServiceStatusModule(database);
    await serviceStatusService.recordMinute();
    await serviceStatusService.recordMinute();

    const { rows } = await database.owner.query<{
      count: number;
    }>(
      "select count(*)::int as count from content.uptime_minutes",
    );
    // Two when the clock turned between the two calls.
    expect([1, 2]).toContain(rows[0]?.count);
  });

  it("counts missed minutes on their own day", async () => {
    await addMinutes(
      `${TODAY} - interval '2 days'`,
      `minute >= ${TODAY} - interval '14 hours' and minute < ${TODAY} - interval '13 hours'`,
    );
    const { days } = await readStatus();

    expect(days[0]).toMatchObject({
      minutesUp: 1440,
      minutesMeasured: 1440,
    });
    expect(days[1]).toMatchObject({
      minutesUp: 1380,
      minutesMeasured: 1440,
    });
  });

  it("starts at the first minute and not at midnight", async () => {
    await addMinutes(`${TODAY} - interval '30 minutes'`);
    const { days } = await readStatus();

    expect(days[0]).toMatchObject({
      minutesUp: 30,
      minutesMeasured: 30,
    });
    expect(countUptime(days)).toBe(100);
  });

  it("goes back ninety days and forgets the rest", async () => {
    await database.owner.query(
      `insert into content.uptime_minutes values
        (date_trunc('minute', now() - interval '100 days'))`,
    );
    expect((await readStatus()).days).toHaveLength(90);

    await database.gateway.removeOldRecords();
    expect((await readStatus()).days).toEqual([]);
  });

  it("isn't open to the database user of assistants", async () => {
    const { rows } = await database.owner.query<{
      isOpen: boolean;
    }>(
      `select has_function_privilege('connector', 'content.record_uptime()', 'execute') as "isOpen"`,
    );
    expect(rows[0]?.isOpen).toBe(false);
  });
});

describe("the share of good minutes", () => {
  it("never rounds a missed minute up to 100", () => {
    expect(
      countUptime([
        { minutesUp: 129_599, minutesMeasured: 129_600 },
      ]),
    ).toBe(99.99);
    expect(countUptime([])).toBeNull();
  });
});
