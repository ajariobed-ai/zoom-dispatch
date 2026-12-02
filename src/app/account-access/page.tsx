import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountAccess } from "@/components/account-access";
import { getUser } from "@/lib/auth";

export const metadata = { title: "Sign up or log in" };

export default async function AccountAccessPage({ searchParams }: { searchParams: Promise<{mode?: string; profile?: string; next?: string; created?: string}> }) {
  const query = await searchParams;
  if (query.profile === "admin") redirect("/owner/login");
  const user = await getUser();
  if (user) redirect(query.next === "send" ? "/send" : "/account");
  const mode = query.mode === "sign-up" ? "sign-up" : "sign-in";
  const profile = query.profile === "vendor" ? "vendor" : query.profile === "client" ? "client" : undefined;
  return <main className="account-page">
    <div className="account-page-panel">
      <AccountAccess initialMode={mode} initialProfile={profile} booking={query.next === "send"} created={query.created === "1"} />
      <Link className="text-link mt-5 inline-block" href="/">Close and return home</Link>
    </div>
  </main>;
}
