import { readdir, readFile } from "node:fs/promises";
import { getMigrations } from "better-auth/db/migration";
import { createAuth } from "../src/lib/auth-config.mjs";
import { createDatabasePool } from "../src/lib/database.mjs";

const migrationsDirectory = new URL("../db/migrations/", import.meta.url);
const pool = createDatabasePool();
let connection;

try {
  connection = await pool.connect();
  await connection.query("BEGIN");
  await connection.query("SELECT pg_advisory_xact_lock(793028448)");
  const authMigrations = await getMigrations(createAuth(pool).options);
  await authMigrations.runMigrations();

  await connection.query("SELECT set_config('zoom_dispatch.owner_email', $1, true)", [
    process.env.OWNER_EMAIL?.trim().toLowerCase() || "",
  ]);
  await connection.query("CREATE TABLE IF NOT EXISTS app_migrations (name text PRIMARY KEY)");

  const { rows } = await connection.query("SELECT name FROM app_migrations");
  const applied = new Set(rows.map((row) => row.name));
  const files = (await readdir(migrationsDirectory)).filter((file) => file.endsWith(".sql")).sort();

  for (const file of files) {
    if (applied.has(file)) continue;
    await connection.query(await readFile(new URL(file, migrationsDirectory), "utf8"));
    await connection.query("INSERT INTO app_migrations (name) VALUES ($1)", [file]);
    console.log(`Applied ${file}.`);
  }

  await connection.query("COMMIT");
  console.log("Application and authentication tables are ready.");
} catch (error) {
  if (connection) await connection.query("ROLLBACK").catch(() => {});
  throw error;
} finally {
  connection?.release();
  await pool.end();
}
