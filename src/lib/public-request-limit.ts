import "server-only";
import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { headers } from "next/headers";
import { getDatabase } from "./db";

const limits = {
  tracking: { count: 120, seconds: 300 },
  complaint: { count: 10, seconds: 900 },
} as const;

export async function allowPublicRequest(action: keyof typeof limits) {
  const requestHeaders = await headers();
  const ip = process.env.VERCEL === "1" ? requestHeaders.get("x-vercel-forwarded-for")?.trim() : undefined;
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) throw new Error("BETTER_AUTH_SECRET is required for public request limits.");
  const requester = createHmac("sha256", secret).update(ip && isIP(ip) ? ip : "local").digest("hex");
  const { count, seconds } = limits[action];
  const result = await getDatabase().query(`
    INSERT INTO public_request_limits AS limits (action, requester, expires_at, hits)
    VALUES ($1, $2, now() + make_interval(secs => $3::integer), 1)
    ON CONFLICT (action, requester) DO UPDATE
      SET expires_at = CASE WHEN limits.expires_at <= now() THEN EXCLUDED.expires_at ELSE limits.expires_at END,
          hits = CASE WHEN limits.expires_at <= now() THEN 1 ELSE limits.hits + 1 END
    WHERE limits.expires_at <= now() OR limits.hits < $4
    RETURNING 1
  `, [action, requester, seconds, count]);
  return result.rowCount === 1;
}
