import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import Link from "next/link";
import { requireOwner } from "@/lib/auth";
import { getApprovedVendors } from "@/lib/owner-data";
import { OwnerShell } from "../../owner-shell";
import { OrderForm } from "./order-form";

export const metadata: Metadata = { title: "Create order", robots: { index: false, follow: false } };

export default async function NewOrderPage() {
  await requireOwner();
  const vendors = await getApprovedVendors();

  return (
    <OwnerShell active="/owner/orders">
      <Link className="text-link" href="/owner/orders">Back to orders</Link>
      <div className="owner-heading"><h1>Create order</h1></div>
      <OrderForm id={randomUUID()} vendors={vendors} />
    </OwnerShell>
  );
}
