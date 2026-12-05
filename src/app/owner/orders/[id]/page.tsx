import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireOwner } from "@/lib/auth";
import { addressSummary, nextStatuses, statusLabels } from "@/lib/dispatch";
import { getDatabase } from "@/lib/db";
import { naira } from "@/lib/delivery-prices";
import { getOrder, getOrderHistory } from "@/lib/owner-data";
import { OwnerDate, OwnerShell } from "../../owner-shell";
import { OrderStatusForm } from "./status-form";
import { FeeForm } from "./fee-form";
import { RiderSummary } from "./rider-summary";
import { DispatchForm } from "./dispatch-form";
import { DeliveryProofView } from "@/components/delivery-proof-view";
import { PickupProofView } from "@/components/pickup-proof-view";
import { clientPilotEnabled, freeRiders, orderDispatch } from "@/lib/rider-dispatch";

export const metadata: Metadata = { title: "Order details", robots: { index: false, follow: false } };

export default async function OrderDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  await requireOwner();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const [order, history, {rows:[dispatch]}, {rows:riders}, pilot] = await Promise.all([
    getOrder(id), getOrderHistory(id), orderDispatch(id), freeRiders(), clientPilotEnabled(),
  ]);
  if (!order) notFound();

  const { rows: [booking] } = await getDatabase().query<{
    recipient: string; parcel: string; starting_fee: number; agreed_fee: number; price_locked: boolean; test_amount: number | null;
  }>(`
    SELECT r.recipient,r.parcel,r.starting_fee,r.agreed_fee,r.price_locked,c.price AS test_amount
    FROM rider_requests r LEFT JOIN parcel_checkouts c ON c.booking_id=r.id WHERE r.order_id=$1
  `, [id]);
  const { rows: [deliveryProof] } = await getDatabase().query<{
    method: "photo" | "recipient_confirmation"; recipient_name: string | null; recorded_at: Date;
  }>("SELECT method,recipient_name,recorded_at FROM delivery_proofs WHERE order_id=$1", [id]);
  const { rows: [pickupProof] } = await getDatabase().query<{ recorded_at: Date }>(
    "SELECT recorded_at FROM pickup_photo_proofs WHERE order_id=$1", [id],
  );
  const testOrder = process.env.VERCEL_ENV === "production" && booking?.test_amount != null;
  const pickup = addressSummary(order.pickup_address);
  const dropoff = addressSummary(order.dropoff_address);
  const summary = [
    `Zoom Dispatch · ${order.order_code}`,
    order.rider_name ? `Rider: ${order.rider_name}` : "",
    booking ? `Recipient: ${booking.recipient} · Parcel: ${booking.parcel}` : "",
    `PICKUP\n${pickup}`,
    `DROP-OFF\n${dropoff}`,
  ].filter(Boolean).join("\n\n");

  return (
    <OwnerShell active="/owner/orders">
      <Link className="text-link" href="/owner/orders">Back to orders</Link>
      <div className="owner-heading">
        <h1 className="owner-code">{order.order_code}</h1>
        <span className="owner-status" data-status={order.status}>{statusLabels[order.status]}</span>
      </div>
      <div className="owner-grid owner-two">
        <section className="owner-card">
          <h2>Order details</h2>
          <dl className="owner-details">
            <div><dt>Vendor</dt><dd>{order.business_name ?? "Direct order"}</dd></div>
            {booking && <>
              <div><dt>Recipient</dt><dd>{booking.recipient}</dd></div>
              <div><dt>Parcel</dt><dd>{booking.parcel}</dd></div>
              <div><dt>{booking.price_locked ? "Price" : "Starting price"}</dt><dd>{naira(booking.starting_fee)}</dd></div>
              {!booking.price_locked && <div><dt>Delivery fee</dt><dd>{naira(booking.agreed_fee)}</dd></div>}
              {booking.test_amount !== null && <div><dt>Paystack test payment · no money collected</dt><dd>{naira(booking.test_amount)}</dd></div>}
            </>}
            <div><dt>Rider</dt><dd>{order.rider_name ?? "Not assigned"}</dd></div>
            <div><dt>Created</dt><dd><OwnerDate value={order.created_at} /></dd></div>
          </dl>
          {booking && !booking.price_locked && order.status === "order_received" && !dispatch?.waiting && <FeeForm key={booking.agreed_fee} id={order.id} starting={booking.starting_fee} current={booking.agreed_fee} />}
          {testOrder ? <p>Test booking · Do not dispatch</p> : nextStatuses[order.status].length > 0 ? (
            <OrderStatusForm key={order.status} id={order.id} status={order.status} riderName={order.rider_name ?? ""} rosterDispatch={Boolean(dispatch?.waiting || dispatch?.state === "accepted")} />
          ) : <p>This delivery is closed.</p>}
        </section>
        {!testOrder && <section className="owner-card">
          <h2>Rider address summary</h2>
          <RiderSummary summary={summary} />
        </section>}
      </div>
      {!testOrder && dispatch && (order.status === "order_received" || order.status === "rider_assigned") && (
        <DispatchForm id={id} fee={booking?.agreed_fee ?? null} assigned={order.status === "rider_assigned"}
          waiting={dispatch.waiting} state={dispatch.state} offeredTo={dispatch.rider_name} canQueue={dispatch.client && pilot} riders={riders} />
      )}
      <DeliveryProofView orderCode={order.order_code} proof={deliveryProof ?? null} />
      <PickupProofView orderCode={order.order_code} proof={pickupProof ?? null} />
      <section className="owner-card owner-history">
        <h2>Status history</h2>
        {history.length ? (
          <ol className="owner-list">
            {history.map((item) => (
              <li key={item.id}>
                <div className="owner-row"><strong>{statusLabels[item.status]}</strong><OwnerDate value={item.created_at} /></div>
                {item.note && <p>{item.note}</p>}
              </li>
            ))}
          </ol>
        ) : <p>No status changes have been recorded.</p>}
      </section>
    </OwnerShell>
  );
}
