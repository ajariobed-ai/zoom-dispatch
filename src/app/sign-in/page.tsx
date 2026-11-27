import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import type { AccountQuery } from "@/components/account-arrival";

export default async function SignInPage({searchParams}: {searchParams: Promise<AccountQuery>}) {
  const {profile, next, created} = await searchParams;
  const booking = next === "send" && profile !== "admin";
  if (await getUser()) redirect(booking ? "/send" : "/account");
  const query = new URLSearchParams({account: "sign-in"});
  if (profile === "client" || profile === "vendor" || profile === "admin") query.set("profile", profile);
  if (created === "1") query.set("created", created);
  redirect((booking ? "/send?" : "/?") + query);
}
