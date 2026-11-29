import "server-only";
import { createClient, type Client } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  campusClient?: Client;
  campusDb?: LibSQLDatabase<typeof schema>;
};

const client = globalForDb.campusClient ?? createClient({
  url: process.env.DATABASE_URL ?? "file:local.db",
  authToken: process.env.DATABASE_TOKEN,
});

export const db = globalForDb.campusDb ?? drizzle(client, { schema });

if (process.env.NODE_ENV !== "production") {
  globalForDb.campusClient = client;
  globalForDb.campusDb = db;
}
