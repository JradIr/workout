import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../../../drizzle/schema";

function databaseUrl() {
  return process.env.DATABASE_URL;
}

export function isDatabaseConfigured() {
  const url = databaseUrl();
  return Boolean(url && !url.includes("[YOUR-PASSWORD]"));
}

const globalForDb = globalThis as unknown as {
  postgres?: ReturnType<typeof postgres>;
};

export function getDb() {
  const url = databaseUrl();
  if (!url || url.includes("[YOUR-PASSWORD]")) {
    throw new Error(
      "DATABASE_URL is not set. Put your Supabase database password in .env.local.",
    );
  }

  const client =
    globalForDb.postgres ??
    postgres(url, {
      prepare: false,
      max: 1,
    });

  if (process.env.NODE_ENV !== "production") {
    globalForDb.postgres = client;
  }

  return drizzle(client, { schema });
}
