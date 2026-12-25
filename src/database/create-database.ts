import {
  type Db,
  MongoClient,
  type MongoClientOptions,
} from "mongodb";

import { ensureIndexes } from "./ensure-indexes";

export interface MongoConnection {
  client: MongoClient;
  database: Db;
}

const CLIENT_OPTIONS: MongoClientOptions = {
  maxPoolSize: process.env.VERCEL ? 5 : 20,
  serverSelectionTimeoutMS: 10_000,
  connectTimeoutMS: 10_000,
  socketTimeoutMS: 45_000,
};

/** Connects to MongoDB and ensures required indexes exist. */
export async function connectMongo(
  uri: string,
  databaseName?: string,
): Promise<MongoConnection> {
  const client = new MongoClient(uri, CLIENT_OPTIONS);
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
  const client = new MongoClient(uri, CLIENT_OPTIONS);
  const database = databaseName
    ? client.db(databaseName)
    : client.db();
  return { client, database };
}
