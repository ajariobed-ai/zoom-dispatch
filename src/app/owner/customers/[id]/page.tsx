import Link from "next/link";
import { notFound } from "next/navigation";
import { requireOwner } from "@/lib/auth";
import { getDatabase } from "@/lib/db";
import { naira } from "@/lib/delivery-prices";
import { statusLabels, type OrderStatus } from "@/lib/dispatch";
import { OwnerDate, OwnerShell } from "../../owner-shell";
import { findCustomer } from "../data";

export const metadata = { title: "Customer deliveries", robots: { index: false } };

export default async function CustomerDetails({ params }: { params: Promise<{ id: string }> }) {
  await requireOwner();
  const customer = await findCustomer((await params).id);
  if (!customer) notFound();
  const { rows } = await getDatabase().query<{
    id: string; recipient: string; created_at: Date; starting_fee: number; price_locked: boolean; decline_reason: string | null;
    order_id: string | null; order_code: string | null; stage: OrderStatus | null;
  }>(`SELECT r.id, r.recipient, r.created_at, r.starting_fee, r.price_locked, r.decline_reason, r.order_id, o.order_code, o.status AS stage
      FROM rider_requests r LEFT JOIN orders o ON o.id = r.order_id
      WHERE r.user_id = $1 ORDER BY r.created_at DESC`, [customer.id]);
  return <OwnerShell active="/owner/customers">
    <Link className="text-link" href="/owner/customers">Back to customers</Link>
    <h1>{customer.name}</h1><p>{customer.email}</p><h2>Deliveries</h2>
    <div className="owner-list">{rows.map(row => <article className="owner-card" key={row.id}>
      <h3>Delivery to {row.recipient}</h3>
      <p><OwnerDate value={row.created_at} /> · {row.price_locked ? "Price:" : "Starting price"} {naira(row.starting_fee)}</p>
      {row.stage && <p>{statusLabels[row.stage]}</p>}
      {row.decline_reason && <p>Declined · {row.decline_reason}</p>}
      {row.order_id && <Link className="text-link owner-code" href={`/owner/orders/${row.order_id}`}>{row.order_code}</Link>}
    </article>)}</div>
    {!rows.length && <p>No deliveries yet.</p>}
  </OwnerShell>;
}
