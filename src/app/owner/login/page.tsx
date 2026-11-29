import { redirect } from "next/navigation";
import { AccountAuthForm } from "@/components/account-auth-form";
import { getProfile } from "@/lib/auth";

export const metadata = { title: "Staff login" };

export default async function StaffLoginPage() {
  const profile = await getProfile();
  if (profile === "admin") redirect("/owner");
  if (profile) redirect("/account");

  return (
    <section className="wrap form-page">
      <header className="form-intro"><h1>Staff login</h1></header>
      <AccountAuthForm mode="sign-in" selectedProfile="admin" />
    </section>
  );
}
