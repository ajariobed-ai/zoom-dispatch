import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";

export default async function CustomerSignup({ searchParams }: { searchParams: Promise<{next?: string}> }) {
  if (await getUser()) redirect("/send");
  const { next } = await searchParams;
  redirect("/account-access?mode=sign-up&profile=client" + (next === "send" ? "&next=send" : ""));
}
