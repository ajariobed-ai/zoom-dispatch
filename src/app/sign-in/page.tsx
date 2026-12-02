import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import type { AccountQuery } from "@/components/account-arrival";

export default async function SignInPage({searchParams}: {searchParams: Promise<AccountQuery>}) {
  const {profile, next, created} = await searchParams;
  if (profile === "admin") redirect("/owner/login");
  const user = await getUser();
  const booking = next === "send";
  if (user) redirect(booking ? "/send" : "/account");
  const query = new URLSearchParams({mode: "sign-in"});
  if (profile === "client" || profile === "vendor") query.set("profile", profile);
  if (created === "1") query.set("created", created);
  if (booking) query.set("next", "send");
  redirect("/account-access?" + query);
}
