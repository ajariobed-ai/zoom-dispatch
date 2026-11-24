import "server-only";
import { headers } from "next/headers";
import { createAuth } from "./auth-config.mjs";
import { getDatabase } from "./db";

let auth: ReturnType<typeof createAuth> | undefined;

export function getAuth() {
  return (auth ??= createAuth(getDatabase()));
}

export async function getOwner() {
  const requestHeaders = await headers();
  const ownerEmail = process.env.OWNER_EMAIL?.trim().toLowerCase();
  if (!ownerEmail) return null;

  const session = await getAuth().api.getSession({ headers: requestHeaders });
  return session?.user.email.toLowerCase() === ownerEmail ? session.user : null;
}
