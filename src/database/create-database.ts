import { type Db, MongoClient } from "mongodb";

import { ensureIndexes } from "./ensure-indexes";

export interface MongoConnection {
  client: MongoClient;
  database: Db;
}

/** Connects to MongoDB and ensures required indexes exist. */
export async function connectMongo(
  uri: string,
  databaseName?: string,
): Promise<MongoConnection> {
  const client = new MongoClient(uri);
  await client.connect();
  const database = databaseName
    ? client.db(databaseName)
    : client.db();
  await ensureIndexes(database);
  return { client, database };
}

/** Creates a lazy MongoClient without awaiting initial I/O. */
export function createMongoConnection(
  uri: string,
  databaseName?: string,
): MongoConnection {
  const client = new MongoClient(uri);
  const database = databaseName
    ? client.db(databaseName)
    : client.db();
  return { client, database };
}
