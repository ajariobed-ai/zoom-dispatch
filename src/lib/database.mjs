import pg from "pg";

export function createDatabasePool() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required.");
  const connectionUrl = new URL(process.env.DATABASE_URL);
  connectionUrl.searchParams.set("sslmode", "verify-full");

  return new pg.Pool({
    connectionString: connectionUrl.href,
    enableChannelBinding: true,
    connectionTimeoutMillis: 10_000,
    max: 4,
  });
}
