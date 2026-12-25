import {
  afterAll,
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";

import {
  COLLECTION_NAMES,
  type FactDocument,
} from "@/database/collections";
import { FactsRepository } from "@/modules/facts/repository/facts.repository";
import { SpacesRepository } from "@/modules/spaces/repository/spaces.repository";
import {
  addSampleContent,
  ANA,
  BEN,
  CLAUDE,
  GROK,
} from "@/test-support/sample-content";
import {
  createTestDatabase,
  type TestDatabase,
} from "@/test-support/test-database";

const database: TestDatabase = await createTestDatabase();
const factsRepository = new FactsRepository();
const spacesRepository = new SpacesRepository();

beforeEach(async () => {
  const collections = await database.database
    .listCollections()
    .toArray();
  await Promise.all(
    collections.map((collection) =>
      database.database
        .collection(collection.name)
        .deleteMany({}),
    ),
  );
  await addSampleContent(database.database);
});

afterAll(() => database.close());

describe("MongoDB access isolation", () => {
  it("shows a connection only its granted spaces and facts", async () => {
    const spaces = await database.gateway.runAs(
      CLAUDE,
      (tx) => spacesRepository.listOpen(tx),
    );
    expect(spaces.map((s) => s.id)).toEqual(["s_work"]);

    const facts = await database.gateway.runAs(
      CLAUDE,
      (tx) => factsRepository.listAll(tx),
    );
    expect(facts.map((f) => f.id).toSorted()).toEqual([
      "f_launch",
      "f_preference",
    ]);
  });

  it("isolates one person's data from another", async () => {
    const anaFacts = await database.gateway.runAs(
      ANA,
      (tx) => factsRepository.listAll(tx),
    );
    const benFacts = await database.gateway.runAs(
      BEN,
      (tx) => factsRepository.listAll(tx),
    );
    expect(anaFacts.map((f) => f.id).toSorted()).toEqual([
      "f_launch",
      "f_preference",
      "f_trip",
    ]);
    expect(benFacts.map((f) => f.id)).toEqual(["f_ben"]);
  });

  it("stops read-only connections and connections from deleting", async () => {
    const refused = await database.gateway.runAs(
      GROK,
      (tx) =>
        factsRepository.insertIfNew(tx, {
          id: "f_new",
          spaceId: "s_work",
          projectId: "p_app",
          aboutPerson: null,
          kind: "status",
          body: "Should fail",
          bodyKey: "should fail",
          words: ["should", "fail"],
          savedBy: "u_ana",
          savedVia: "c_grok",
          sourceLabel: "Grok",
        }),
    );
    expect(refused).toBeUndefined();

    await database.gateway.runAs(CLAUDE, (tx) =>
      factsRepository.remove(tx, "f_launch"),
    );
    const stillThere = await database.database
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .findOne({ _id: "f_launch" });
    expect(stillThere).not.toBeNull();
  });

  it("resolves add-on key hashes and cleans up expired records", async () => {
    expect(
      await database.gateway.findConnectionIdByKeyHash(
        Buffer.from([1]),
      ),
    ).toBe("c_key");
    expect(
      await database.gateway.findConnectionIdByKeyHash(
        Buffer.from([2]),
      ),
    ).toBeNull();

    const oldDate = new Date(
      Date.now() - 100 * 86_400_000,
    );
    const recentDate = new Date(
      Date.now() - 89 * 86_400_000,
    );
    await database.database
      .collection(COLLECTION_NAMES.activity)
      .insertMany([
        {
          _id: "1" as never,
          sequence: 1,
          at: oldDate,
          personId: "u_ana",
          spaceId: null,
          projectId: null,
          sourceLabel: "Claude",
          action: "read",
          itemCount: 0,
          outcome: "ok",
        },
        {
          _id: "2" as never,
          sequence: 2,
          at: recentDate,
          personId: "u_ana",
          spaceId: null,
          projectId: null,
          sourceLabel: "Claude",
          action: "read",
          itemCount: 0,
          outcome: "ok",
        },
      ]);
    await database.database
      .collection(COLLECTION_NAMES.connections)
      .updateMany({}, { $set: { createdAt: oldDate } });

    await database.gateway.removeOldRecords();

    expect(
      await database.database
        .collection(COLLECTION_NAMES.activity)
        .countDocuments(),
    ).toBe(1);
    expect(
      await database.database
        .collection(COLLECTION_NAMES.connections)
        .countDocuments({ _id: "c_key" as never }),
    ).toBe(0);
  });
});
