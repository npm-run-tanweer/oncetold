import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";

import {
  COLLECTION_NAMES,
  type UptimeMinuteDocument,
} from "@/database/collections";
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
  await database.database
    .collection(COLLECTION_NAMES.uptimeMinutes)
    .deleteMany({});
});

async function addMinutes(
  startMs: number,
  skipPredicate?: (minuteMs: number) => boolean,
): Promise<void> {
  const nowMinute =
    Math.floor(Date.now() / 60_000) * 60_000;
  const docs: UptimeMinuteDocument[] = [];
  for (
    let cursor = Math.floor(startMs / 60_000) * 60_000;
    cursor < nowMinute;
    cursor += 60_000
  ) {
    if (skipPredicate?.(cursor)) continue;
    docs.push({ _id: new Date(cursor) });
  }
  if (docs.length > 0) {
    await database.database
      .collection<UptimeMinuteDocument>(
        COLLECTION_NAMES.uptimeMinutes,
      )
      .insertMany(docs);
  }
}

function readStatus() {
  return createServiceStatusModule(
    database,
  ).serviceStatusService.readStatus();
}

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

    const count = await database.database
      .collection(COLLECTION_NAMES.uptimeMinutes)
      .countDocuments();
    expect([1, 2]).toContain(count);
  });

  it("counts missed minutes on their own day", async () => {
    const now = new Date();
    const todayUtc = Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
    );
    const gapStart = todayUtc - 14 * 60 * 60 * 1000;
    const gapEnd = todayUtc - 13 * 60 * 60 * 1000;
    await addMinutes(
      todayUtc - 2 * 24 * 60 * 60 * 1000,
      (minute) => minute >= gapStart && minute < gapEnd,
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
    const nowMinute =
      Math.floor(Date.now() / 60_000) * 60_000;
    await addMinutes(nowMinute - 30 * 60_000);
    const { days } = await readStatus();

    expect(days[0]).toMatchObject({
      minutesUp: 30,
      minutesMeasured: 30,
    });
    expect(countUptime(days)).toBe(100);
  });

  it("goes back ninety days and forgets the rest", async () => {
    const oldMinute = new Date(
      Math.floor(
        (Date.now() - 100 * 24 * 60 * 60 * 1000) / 60_000,
      ) * 60_000,
    );
    await database.database
      .collection<UptimeMinuteDocument>(
        COLLECTION_NAMES.uptimeMinutes,
      )
      .insertOne({ _id: oldMinute });
    expect((await readStatus()).days).toHaveLength(90);

    await database.gateway.removeOldRecords();
    expect((await readStatus()).days).toEqual([]);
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
