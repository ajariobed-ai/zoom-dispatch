import "server-only";
import type { PoolClient } from "pg";
import { getDatabase } from "./db";
import { parseOrderCode } from "./tracking";

export type ParcelBooking = {
  id: string;
  user_id: string;
  category: "ring" | "city";
  price: number;
  pickup: object;
  dropoff: object;
  recipient: string;
  parcel: string;
  vendor_pickup_run_id?: string | null;
};

export async function withBookingTransaction<T>(work: (connection: PoolClient) => Promise<T>) {
  const connection = await getDatabase().connect();
  try {
    await connection.query("BEGIN");
    const result = await work(connection);
    await connection.query("COMMIT");
    return result;
  } catch (error) {
    await connection.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    connection.release();
  }
}

export async function bookParcel(connection: PoolClient, booking: ParcelBooking) {
  const { id, user_id, category, price, pickup, dropoff, recipient, parcel, vendor_pickup_run_id } = booking;
  if (vendor_pickup_run_id && !await vendorPickupRunBelongsTo(connection, vendor_pickup_run_id, user_id, true)) {
    throw new Error("The selected vendor pickup run is no longer available.");
  }
  await connection.query(`
    INSERT INTO rider_requests (id,user_id,category,starting_fee,pickup,dropoff,recipient,parcel,price_locked,vendor_pickup_run_id)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,true,$9::uuid) ON CONFLICT (id) DO NOTHING
  `, [id,user_id,category,price,pickup,dropoff,recipient,parcel,vendor_pickup_run_id ?? null]);

  // The insert trigger issues the code and records Order received in the same transaction.
  const { rows: [order] } = await connection.query<{ order_code: string }>(`
    SELECT o.order_code FROM rider_requests r JOIN orders o ON o.id = r.order_id
    WHERE r.id = $1 AND r.user_id = $2 AND r.status = 'accepted'
      AND r.vendor_pickup_run_id IS NOT DISTINCT FROM $3::uuid
      AND EXISTS (SELECT 1 FROM status_updates s WHERE s.order_id = o.id AND s.status = 'order_received')
  `, [id,user_id,vendor_pickup_run_id ?? null]);
  if (!order || parseOrderCode(order.order_code) !== order.order_code) {
    throw new Error("Booking has no trackable order.");
  }
  if (vendor_pickup_run_id) {
    await connection.query(`
      UPDATE orders o SET vendor_id=pr.vendor_id
      FROM rider_requests r JOIN vendor_pickup_runs pr ON pr.id=r.vendor_pickup_run_id
      WHERE r.id=$1 AND r.user_id=$2 AND r.vendor_pickup_run_id=$3 AND o.id=r.order_id
    `, [id,user_id,vendor_pickup_run_id]);
  }
  return order.order_code;
}

export async function vendorPickupRunBelongsTo(connection: PoolClient, runId: string, userId: string, lock = false) {
  const { rowCount } = await connection.query(`
    SELECT 1 FROM vendor_pickup_runs r JOIN vendors v ON v.id=r.vendor_id
    WHERE r.id=$1 AND v.account_user_id=$2 AND v.status='approved' AND r.status='confirmed'
    ${lock ? "FOR UPDATE OF r,v" : ""}
  `, [runId, userId]);
  return rowCount === 1;
}
