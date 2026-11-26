import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionCookie } from "better-auth/cookies";
import { createAuth } from "./auth-config.mjs";
import { getDatabase } from "./db";

let auth: ReturnType<typeof createAuth> | undefined;

export function getAuth() {
  return (auth ??= createAuth(getDatabase()));
}

export const getUser = cache(async function getUser() {
  const requestHeaders = await headers();
  if (!getSessionCookie(requestHeaders)) return null;
  const session = await getAuth().api.getSession({ headers: requestHeaders });
  return session?.user ?? null;
});

export const getOwner = cache(async function getOwner() {
  const user = await getUser();
  const ownerEmail = process.env.OWNER_EMAIL?.trim().toLowerCase();
  if (!ownerEmail || user?.email.toLowerCase() !== ownerEmail) return null;

  const access = await getDatabase().query("SELECT 1 FROM dispatch_owner_access WHERE user_id = $1", [user.id]);
  return access.rowCount === 1 ? user : null;
});

export async function requireOwner() {
  const owner = await getOwner();
  if (!owner) redirect(await getUser() ? "/vendors/account" : "/sign-in");
  return owner;
}
