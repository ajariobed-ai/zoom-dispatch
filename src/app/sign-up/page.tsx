import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";

export default async function Signup({ searchParams }: { searchParams: Promise<{ profile?: string; next?: string }> }) {
  const { profile, next } = await searchParams;
  const booking = next === "send";
  if (await getUser()) redirect(booking ? "/send" : "/account");
  const query = new URLSearchParams({ account: "sign-up" });
  if (profile === "client" || profile === "vendor") query.set("profile", profile);
  if (booking) query.set("next", "send");
  redirect("/?" + query);
}
