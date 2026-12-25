import { readEnvironment } from "@/configuration/environment";
import { connectMongo } from "@/database/create-database";

/** Ensures MongoDB is reachable and all indexes exist. */
export async function updateTables(): Promise<void> {
  const environment = readEnvironment();
  const connection = await connectMongo(
    environment.mongodb.uri,
    environment.mongodb.databaseName,
  );
  await connection.client.close();
}
