import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionCookie } from "better-auth/cookies";
import { getAccountProfile } from "./account-profile.mjs";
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

export const getProfile = cache(async function getProfile() {
  const user = await getUser();
  return user ? getAccountProfile(getDatabase(), user.id) : null;
});

export const getOwner = cache(async function getOwner() {
  return (await getProfile()) === "admin" ? getUser() : null;
});

export async function requireOwner() {
  const owner = await getOwner();
  if (!owner) redirect(await getUser() ? "/account" : "/owner/login");
  return owner;
}
