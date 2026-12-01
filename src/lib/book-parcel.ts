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
  const { id, user_id, category, price, pickup, dropoff, recipient, parcel } = booking;
  await connection.query(`
    INSERT INTO rider_requests (id,user_id,category,starting_fee,pickup,dropoff,recipient,parcel,price_locked)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,true) ON CONFLICT (id) DO NOTHING
  `, [id,user_id,category,price,pickup,dropoff,recipient,parcel]);

  // The insert trigger issues the code and records Order received in the same transaction.
  const { rows: [order] } = await connection.query<{ order_code: string }>(`
    SELECT o.order_code FROM rider_requests r JOIN orders o ON o.id = r.order_id
    WHERE r.id = $1 AND r.user_id = $2 AND r.status = 'accepted'
      AND EXISTS (SELECT 1 FROM status_updates s WHERE s.order_id = o.id AND s.status = 'order_received')
  `, [id,user_id]);
  if (!order || parseOrderCode(order.order_code) !== order.order_code) {
    throw new Error("Booking has no trackable order.");
  }
  return order.order_code;
}
