import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountAuthForm } from "@/components/account-auth-form";
import { getProfile, getUser } from "@/lib/auth";
import { getVendorApplication } from "@/lib/vendor-account";
import { VendorForm } from "./vendor-form";

export const metadata: Metadata = { title: "Vendor sign-up" };

export default async function VendorSignupPage() {
  const user = await getUser();
  if (user && await getProfile() !== "vendor") redirect("/account");
  if (user && await getVendorApplication(user.id)) redirect("/vendors/account");

  return (
    <section className="wrap form-page">
      <div className="form-intro">
        <p className="eyebrow">For businesses</p>
        <h1>{user ? "Vendor application" : "Vendor sign-up"}</h1>
        <p>{user
          ? "Tell us about your business so Zoom Dispatch can review your application and contact you about pickups."
          : "Create an account to apply for vendor pickups and check your application status later."}</p>
      </div>
      {user ? <VendorForm /> : <AccountAuthForm mode="sign-up" />}
    </section>
  );
}
