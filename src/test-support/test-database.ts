import { randomUUID } from "node:crypto";

import type { Db, MongoClient } from "mongodb";

import { connectMongo } from "@/database/create-database";
import { DatabaseGateway } from "@/database/database-gateway";

export interface TestDatabase {
  uri: string;
  databaseName: string;
  client: MongoClient;
  database: Db;
  gateway: DatabaseGateway;
  close: () => Promise<void>;
}

/** Creates an isolated MongoDB database for one test file. */
export async function createTestDatabase(): Promise<TestDatabase> {
  const baseUri =
    process.env.TEST_MONGODB_URI ??
    "mongodb://127.0.0.1:27017";
  const databaseName = `oncetold_test_${randomUUID().replaceAll("-", "")}`;
  const { client, database } = await connectMongo(
    baseUri,
    databaseName,
  );
  const gateway = new DatabaseGateway(client, database);
  return {
    uri: baseUri,
    databaseName,
    client,
    database,
    gateway,
    close: async () => {
      await database.dropDatabase();
      await gateway.close();
    },
  };
}
