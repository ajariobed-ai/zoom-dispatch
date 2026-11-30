import { redirect } from "next/navigation";
import { AccountAuthForm } from "@/components/account-auth-form";
import { getProfile } from "@/lib/auth";

export const metadata = { title: "Rider sign-in", robots: { index:false, follow:false } };

export default async function RiderLogin() {
  if (await getProfile() === "rider") redirect("/rider");
  return <section className="wrap form-page form-page-narrow">
    <div className="form-intro">
      <h1>Rider sign-in</h1>
      <p>Use the email and password you set up from your dispatch invitation.</p>
    </div>
    <AccountAuthForm mode="sign-in" selectedProfile="rider" />
  </section>;
}
