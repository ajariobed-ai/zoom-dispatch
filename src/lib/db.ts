import "server-only";
import { createDatabasePool } from "./database.mjs";

let database: ReturnType<typeof createDatabasePool> | undefined;

export function getDatabase() {
  return (database ??= createDatabasePool());
}
