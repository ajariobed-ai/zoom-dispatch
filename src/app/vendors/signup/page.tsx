import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getProfile, getUser } from "@/lib/auth";
import { getVendorApplication } from "@/lib/vendor-account";
import { VendorForm } from "./vendor-form";

export const metadata: Metadata = { title: "Vendor sign-up" };

export default async function VendorSignupPage() {
  const user = await getUser();
  if (!user) redirect("/account-access?mode=sign-up&profile=vendor");
  if (await getProfile() !== "vendor") redirect("/account");
  if (await getVendorApplication(user.id)) redirect("/vendors/account");

  return (
    <section className="wrap form-page">
      <div className="form-intro">
        <p className="eyebrow">For businesses</p>
        <h1>Vendor application</h1>
        <p>Tell us about your business so Zoom Dispatch can review your application and contact you about pickups.</p>
      </div>
      <VendorForm />
    </section>
  );
}
