import { text } from "node:stream/consumers";
import { createAuth } from "../src/lib/auth-config.mjs";
import { createDatabasePool } from "../src/lib/database.mjs";

const email = process.env.OWNER_EMAIL?.trim().toLowerCase();
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Set OWNER_EMAIL in .env.local.");
if (process.stdin.isTTY) throw new Error("Provide the owner password through standard input.");

const password = (await text(process.stdin)).replace(/\r?\n$/, "");
if (password.length < 12 || password.length > 128) throw new Error("Use a password of 12 to 128 characters.");

const pool = createDatabasePool();
try {
  const auth = createAuth(pool, { allowProvisioning: true });
  const { user } = await auth.api.signUpEmail({ body: { name: "Zoom Dispatch Owner", email, password } });
  const enrolled = await pool.query(
    `INSERT INTO dispatch_owner_access (user_id)
     SELECT id FROM "user" WHERE id = $1 AND lower(email) = $2
     ON CONFLICT (user_id) DO NOTHING`,
    [user.id, email],
  );
  if (enrolled.rowCount !== 1) throw new Error("Owner access could not be added. Check whether the owner is already configured.");
  console.log("Owner account created and granted dashboard access.");
} finally {
  await pool.end();
}
