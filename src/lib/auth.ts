import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createAuth } from "./auth-config.mjs";
import { getDatabase } from "./db";

let auth: ReturnType<typeof createAuth> | undefined;

export function getAuth() {
  return (auth ??= createAuth(getDatabase()));
}

export const getOwner = cache(async function getOwner() {
  const requestHeaders = await headers();
  const ownerEmail = process.env.OWNER_EMAIL?.trim().toLowerCase();
  if (!ownerEmail) return null;

  const session = await getAuth().api.getSession({ headers: requestHeaders });
  return session?.user.email.toLowerCase() === ownerEmail ? session.user : null;
});

export async function requireOwner() {
  const owner = await getOwner();
  if (!owner) redirect("/owner/login");
  return owner;
}
