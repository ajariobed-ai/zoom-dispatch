import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountAuthForm } from "@/components/account-auth-form";
import { getUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ created?: string; next?: string }> }) {
  const { created, next } = await searchParams;
  if (await getUser()) redirect(next === "send" ? "/send" : "/account");

  return (
    <section className="wrap form-page form-page-narrow">
      <div className="form-intro">
        <h1>Sign in</h1>
        <p>{created === "1" ? "Use your email and password to continue." : "Sign in to your Zoom Dispatch account."}</p>
      </div>
      <AccountAuthForm mode="sign-in" next={next === "send" ? "send" : undefined} />
    </section>
  );
}
