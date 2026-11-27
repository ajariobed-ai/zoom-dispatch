import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { getDatabase } from "@/lib/db";
import { statusLabels, type OrderStatus } from "@/lib/dispatch";
import { deliveryPrices, naira } from "@/lib/delivery-prices";
import { SignOutButton } from "@/components/sign-out-button";

export const metadata = { title: "My deliveries", robots: { index: false } };

export default async function Deliveries() {
  const user = await getUser();
  if (!user) redirect("/sign-in");
  const { rows } = await getDatabase().query<{
    id: string; recipient: string; category: "ring" | "city"; starting_fee: number; agreed_fee: number | null;
    decline_reason: string | null; order_code: string | null; stage: OrderStatus | null;
  }>(`SELECT r.id,r.recipient,r.category,r.starting_fee,r.agreed_fee,r.decline_reason,o.order_code,o.status AS stage
      FROM rider_requests r LEFT JOIN orders o ON o.id=r.order_id
      WHERE r.user_id=$1 ORDER BY r.created_at DESC`, [user.id]);
  return <section className="wrap form-page form-page-narrow">
    <div className="form-intro"><h1>My deliveries</h1><p>{user.email}</p></div>
    <div className="actions"><Link className="button" href="/send">Send a parcel</Link><SignOutButton /></div>
    <div className="owner-list my-4">{rows.length ? rows.map(r => <article className="form-card" key={r.id}>
      <h2>Delivery to {r.recipient}</h2><p>{deliveryPrices[r.category].service} · From {naira(r.starting_fee)}</p>
      <strong>{r.stage ? statusLabels[r.stage] : r.decline_reason ? "Declined" : "Awaiting dispatch confirmation"}</strong>
      {r.decline_reason && <p>{r.decline_reason}</p>}
      {r.agreed_fee && <p>Confirmed fee {naira(r.agreed_fee)}</p>}
      {r.order_code && <p>Share tracking code <strong>{r.order_code}</strong> with the recipient to use on the <Link className="text-link" href="/track">tracking page</Link>.</p>}
    </article>) : <p>You haven’t requested a delivery yet.</p>}</div>
  </section>;
}
