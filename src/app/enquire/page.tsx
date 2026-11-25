import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import { connection } from "next/server";
import { ComplaintForm } from "./complaint-form";

export const metadata: Metadata = { title: "Enquire" };

export default async function EnquirePage() {
  await connection();
  return (
    <section className="wrap form-page">
      <div className="form-intro">
        <h1>Contact Zoom Dispatch</h1>
        <p>Use the form to report a problem with an existing order. For quotes, general questions, or help without an order code, call dispatch.</p>
        <a className="button" href="tel:+2348038093392">Call 0803 809 3392</a>
        <p>Ring Road, Benin City</p>
      </div>
      <ComplaintForm id={randomUUID()} />
    </section>
  );
}
