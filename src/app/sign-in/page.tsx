import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountAuthForm } from "@/components/account-auth-form";
import { ProfilePicker } from "@/components/profile-picker";
import { getUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default async function SignInPage({ searchParams }: {
  searchParams: Promise<{ created?: string; next?: string; profile?: string }>;
}) {
  const { created, next, profile } = await searchParams;
  const booking = next === "send" && profile !== "admin";
  if (await getUser()) redirect(booking ? "/send" : "/account");
  if (profile !== "client" && profile !== "vendor" && profile !== "admin") {
    return <ProfilePicker mode="sign-in" booking={booking} />;
  }
  const title = { client: "Client", vendor: "Vendor", admin: "Admin" }[profile];
  return (
    <section className="wrap form-page form-page-narrow">
      <div className="form-intro">
        <h1>{title} sign-in</h1>
        <p>{created === "1" ? "Your account is ready. Sign in to continue." : "Enter your Zoom Dispatch account details."}</p>
      </div>
      <AccountAuthForm mode="sign-in" selectedProfile={profile} next={booking ? "send" : undefined} />
    </section>
  );
}
