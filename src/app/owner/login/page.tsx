import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getOwner } from "@/lib/auth";
import { OwnerLoginForm } from "./owner-login-form";

export const metadata: Metadata = {
  title: "Owner sign-in",
  robots: { index: false, follow: false },
};

export default async function OwnerLoginPage() {
  if (await getOwner()) redirect("/owner");

  return (
    <section className="wrap form-page form-page-narrow">
      <div className="form-intro">
        <h1>Owner sign-in</h1>
        <p>Sign in to manage Zoom Dispatch operations.</p>
      </div>
      <OwnerLoginForm />
    </section>
  );
}
