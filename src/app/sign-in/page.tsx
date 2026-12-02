import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import type { AccountQuery } from "@/components/account-arrival";

export default async function SignInPage({searchParams}: {searchParams: Promise<AccountQuery>}) {
  const {profile, next, created} = await searchParams;
  if (profile === "admin") redirect("/owner/login");
  const booking = next === "send";
  if (await getUser()) redirect(booking ? "/send" : "/account");
  if (booking) {
    const query = new URLSearchParams({ account: "sign-in", next: "send" });
    query.set("profile", profile === "vendor" ? "vendor" : "client");
    if (created === "1") query.set("created", created);
    redirect("/?" + query);
  }
  const query = new URLSearchParams({account: "sign-in"});
  if (profile === "client" || profile === "vendor") query.set("profile", profile);
  if (created === "1") query.set("created", created);
  redirect("/?" + query);
}
