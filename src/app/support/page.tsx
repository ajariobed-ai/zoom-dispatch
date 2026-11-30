import { DispatchContact } from "@/components/dispatch-contact";
import { DispatchEmail } from "@/components/dispatch-email";
import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import { connection } from "next/server";
import { ComplaintForm } from "./complaint-form";
import { getProfile } from "@/lib/auth";
import { parseOrderCode } from "@/lib/tracking";

export const metadata: Metadata = { title: "Delivery support" };

export default async function SupportPage({ searchParams }: { searchParams: Promise<{ orderCode?: string | string[] }> }) {
  await connection();
  const [profile, query] = await Promise.all([getProfile(), searchParams]);
  const orderCode = parseOrderCode(query.orderCode) ?? "";
  return (
    <section className="wrap form-page">
      <div className="form-intro">
        <h1>Delivery support</h1>
        <p>Use the form to report a problem with an existing order. For quotes, general questions, or help without an order code, contact dispatch directly.</p>
        {profile === "vendor" && <p>For batch or recurring pickups, call or WhatsApp dispatch to arrange a schedule.</p>}
        <div className="flex flex-wrap items-center gap-3"><DispatchContact className="button" /><DispatchEmail /></div>
        <p>Ring Road, Benin City</p>
      </div>
      <ComplaintForm key={orderCode} id={randomUUID()} initialOrderCode={orderCode} />
    </section>
  );
}
