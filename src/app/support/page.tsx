import { DispatchContact } from "@/components/dispatch-contact";
import { DispatchEmail } from "@/components/dispatch-email";
import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import { connection } from "next/server";
import { ComplaintForm } from "./complaint-form";

export const metadata: Metadata = { title: "Delivery support" };

export default async function SupportPage() {
  await connection();
  return (
    <section className="wrap form-page">
      <div className="form-intro">
        <h1>Delivery support</h1>
        <p>Use the form to report a problem with an existing order. For quotes, general questions, or help without an order code, contact dispatch directly.</p>
        <div className="flex flex-wrap items-center gap-3"><DispatchContact className="button" /><DispatchEmail /></div>
        <p>Ring Road, Benin City</p>
      </div>
      <ComplaintForm id={randomUUID()} />
    </section>
  );
}
