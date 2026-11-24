import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import { connection } from "next/server";
import { VendorForm } from "./vendor-form";

export const metadata: Metadata = { title: "Vendor sign-up" };

export default async function VendorSignupPage() {
  await connection();
  return (
    <section className="wrap form-page">
      <div className="form-intro">
        <p className="eyebrow">For businesses</p>
        <h1>Vendor sign-up</h1>
        <p>Tell us about your business so Zoom Dispatch can review your application and contact you about pickups.</p>
      </div>
      <VendorForm submissionId={randomUUID()} />
    </section>
  );
}
