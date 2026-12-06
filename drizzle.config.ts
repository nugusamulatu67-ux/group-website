import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

if (!process.env.TURSO_DATABASE_URL) config({ path: ".env.local" });

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "turso",
  dbCredentials: {
    url: process.env.TURSO_DATABASE_URL ?? process.env.DATABASE_URL ?? "file:local.db",
    authToken: process.env.TURSO_AUTH_TOKEN || process.env.DATABASE_TOKEN || undefined,
  },
});
