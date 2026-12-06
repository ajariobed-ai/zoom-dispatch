import Link from "next/link";
import { redirect } from "next/navigation";
import { getProfile, getUser } from "@/lib/auth";
import { deliveryPageSize, getClientOrders, readDeliveryPage, type ClientDelivery } from "@/lib/account-deliveries";
import { DeliveryList, DeliveryStatus } from "@/components/delivery-dashboard/delivery-list";
import { RefreshActiveDeliveries } from "@/components/delivery-dashboard/refresh-active-deliveries";
import styles from "@/components/delivery-dashboard/dashboard.module.css";
import { getDatabase } from "@/lib/db";
import type { OrderStatus } from "@/lib/dispatch";
import { deliveryPrices, naira } from "@/lib/delivery-prices";

export const metadata = { title: "My deliveries", robots: { index: false } };

function clientDeliveryDetails(delivery: ClientDelivery) {
  return (
    <>
      <p><strong>Delivery to {delivery.recipient}</strong></p>
      <p>{deliveryPrices[delivery.category].service} · {delivery.price_locked ? "Price:" : "From"} {naira(delivery.starting_fee)}</p>
      {delivery.decline_reason && <p>{delivery.decline_reason}</p>}
      {!delivery.price_locked && delivery.agreed_fee !== null && <p>Confirmed fee {naira(delivery.agreed_fee)}</p>}
      {delivery.order_code && (
        <p>Share the order code with the recipient to use on the <Link className="text-link" href="/track">tracking page</Link>.</p>
      )}
    </>
  );
}

export default async function Deliveries({ searchParams }: { searchParams: Promise<{ page?: string | string[] }> }) {
  const user = await getUser();
  if (!user) redirect("/sign-in");
  if (await getProfile() === "client") {
    const page = readDeliveryPage((await searchParams).page);
    const deliveries = await getClientOrders(user.id, page);
    const hasMore = deliveries.length > deliveryPageSize;

    return (
      <section className={`wrap ${styles.dashboard}`} aria-labelledby="client-orders-heading">
        <RefreshActiveDeliveries active={deliveries.slice(0, deliveryPageSize).some(delivery => delivery.status !== "delivered" && delivery.status !== "failed" && delivery.status !== "declined")} />
        <div className={styles.panel}>
          <div className={styles.panelHeading}>
            <h1 id="client-orders-heading">My deliveries</h1>
            <Link className="button" href="/send">Request pickup</Link>
          </div>
          <DeliveryList deliveries={deliveries.slice(0, deliveryPageSize)} path="/deliveries"
            renderDetails={clientDeliveryDetails} emptyMessage={page > 1 ? "No deliveries on this page." : undefined} />
          {(page > 1 || hasMore) && (
            <nav className={styles.pagination} aria-label="Order pages">
              {page > 1 && <Link href={`/deliveries?page=${page - 1}`}>Previous</Link>}
              <span>Page {page}</span>
              {hasMore && <Link href={`/deliveries?page=${page + 1}`}>Next</Link>}
            </nav>
          )}
        </div>
      </section>
    );
  }

  const { rows } = await getDatabase().query<{
    id: string; recipient: string; category: "ring" | "city"; starting_fee: number; agreed_fee: number | null;
    decline_reason: string | null; order_code: string | null; stage: OrderStatus | null; price_locked: boolean; test_paid: boolean;
  }>(`SELECT r.id,r.recipient,r.category,r.starting_fee,r.agreed_fee,r.decline_reason,o.order_code,o.status AS stage,
      r.price_locked,c.booking_id IS NOT NULL AS test_paid
      FROM rider_requests r LEFT JOIN orders o ON o.id=r.order_id
      LEFT JOIN parcel_checkouts c ON c.booking_id=r.id
      WHERE r.user_id=$1 ORDER BY r.created_at DESC`, [user.id]);
  return <section className="wrap form-page form-page-narrow">
    <div className="form-intro"><h1>My deliveries</h1><p>{user.email}</p></div>
    <div className="actions"><Link className="button" href="/send">Send a parcel</Link></div>
    <div className="owner-list my-4">{rows.length ? rows.map(r => <article className="form-card" key={r.id}>
      <h2>Delivery to {r.recipient}</h2><p>{deliveryPrices[r.category].service} · {r.price_locked ? "Price:" : "From"} {naira(r.starting_fee)}</p>
      {r.stage ? <DeliveryStatus status={r.stage} testPaid={r.test_paid} /> : <strong>{r.decline_reason ? "Declined" : "Tracking unavailable"}</strong>}
      {r.decline_reason && <p>{r.decline_reason}</p>}
      {!r.price_locked && r.agreed_fee && <p>Confirmed fee {naira(r.agreed_fee)}</p>}
      {r.test_paid && <p>Paystack test payment · No money collected</p>}
      {r.order_code && <p>Share tracking code <strong className="owner-code">{r.order_code}</strong> with the recipient to use on the <Link className="text-link" href="/track">tracking page</Link>.</p>}
    </article>) : <p>You haven’t requested a delivery yet.</p>}</div>
  </section>;
}
