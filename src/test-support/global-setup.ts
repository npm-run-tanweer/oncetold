import { MongoMemoryServer } from "mongodb-memory-server";

let memoryServer: MongoMemoryServer | undefined;

export async function setup(): Promise<void> {
  if (process.env.TEST_MONGODB_URI) return;
  memoryServer = await MongoMemoryServer.create();
  process.env.TEST_MONGODB_URI = memoryServer.getUri();
}

export async function teardown(): Promise<void> {
  await memoryServer?.stop();
}
