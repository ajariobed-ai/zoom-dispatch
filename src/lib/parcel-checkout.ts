import "server-only";
import { bookParcel, vendorPickupRunBelongsTo, withBookingTransaction, type ParcelBooking } from "./book-parcel";
import { getDatabase } from "./db";
import { initializePaystack, paystackCheckoutUrl, verifyPaystack } from "./paystack";

type Checkout = ParcelBooking & { booking_id: string | null };
type Attempt = { reference: string; checkout_url: string | null };
type CheckoutSummary = { price: number; booking_id: string | null; reference: string | null; can_resume: boolean; vendor_pickup_run_id: string | null };

export async function saveCheckout(booking: ParcelBooking) {
  const { id, user_id, category, price, pickup, dropoff, recipient, parcel, vendor_pickup_run_id } = booking;
  await withBookingTransaction(async db => {
    if (vendor_pickup_run_id && !await vendorPickupRunBelongsTo(db, vendor_pickup_run_id, user_id, true)) {
      throw new Error("The selected vendor pickup run is no longer available.");
    }
    await db.query(`
      INSERT INTO parcel_checkouts (id,user_id,category,price,pickup,dropoff,recipient,parcel,vendor_pickup_run_id)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::uuid) ON CONFLICT (id) DO NOTHING
    `, [id,user_id,category,price,pickup,dropoff,recipient,parcel,vendor_pickup_run_id ?? null]);
    const { rows: [saved] } = await db.query<{ user_id: string; vendor_pickup_run_id: string | null }>(
      "SELECT user_id,vendor_pickup_run_id FROM parcel_checkouts WHERE id=$1 FOR UPDATE", [id],
    );
    if (!saved || saved.user_id !== user_id || saved.vendor_pickup_run_id !== (vendor_pickup_run_id ?? null)) {
      throw new Error("Checkout details do not match the submitted pickup run.");
    }
  });
}

export async function getCheckout(id: string, userId: string) {
  const { rows: [checkout] } = await getDatabase().query<CheckoutSummary>(`
    SELECT c.price, c.booking_id, c.vendor_pickup_run_id, a.reference, a.checkout_url IS NOT NULL AS can_resume
    FROM parcel_checkouts c
    LEFT JOIN parcel_checkout_attempts a ON a.checkout_id=c.id AND a.closed_at IS NULL
    WHERE c.id=$1 AND c.user_id=$2
  `, [id,userId]);
  return checkout;
}

export async function getUnpaidCheckouts(userId: string) {
  const { rows } = await getDatabase().query<{ id: string; price: number; recipient: string }>(`
    SELECT id, price, recipient FROM parcel_checkouts
    WHERE user_id=$1 AND booking_id IS NULL ORDER BY created_at DESC LIMIT 5
  `, [userId]);
  return rows;
}

export async function openCheckout(id: string, userId: string, email: string) {
  // Reserve the reference before calling Paystack so an ambiguous timeout can retry the same reference.
  await withBookingTransaction(async db => {
    const { rows: [checkout] } = await db.query<{ booking_id: string | null; vendor_pickup_run_id: string | null }>(
      "SELECT booking_id,vendor_pickup_run_id FROM parcel_checkouts WHERE id=$1 AND user_id=$2 FOR UPDATE", [id,userId]);
    if (!checkout) return;
    if (checkout.booking_id) return checkout.vendor_pickup_run_id ? `/vendors/pickups/runs/${checkout.vendor_pickup_run_id}` : "/deliveries";
    await db.query(`
      INSERT INTO parcel_checkout_attempts (checkout_id) VALUES ($1)
      ON CONFLICT (checkout_id) WHERE closed_at IS NULL DO NOTHING
    `, [id]);
  });

  return withBookingTransaction(async db => {
    const { rows: [checkout] } = await db.query<Checkout>(
      "SELECT * FROM parcel_checkouts WHERE id=$1 AND user_id=$2 FOR UPDATE", [id,userId]);
    if (!checkout) throw new Error("Checkout unavailable.");
    if (checkout.booking_id) return checkout.vendor_pickup_run_id ? `/vendors/pickups/runs/${checkout.vendor_pickup_run_id}` : "/deliveries";
    const { rows: [attempt] } = await db.query<Attempt>(`
      SELECT reference, checkout_url FROM parcel_checkout_attempts
      WHERE checkout_id=$1 AND closed_at IS NULL
    `, [id]);
    if (!attempt) throw new Error("Checkout attempt unavailable.");
    if (attempt.checkout_url) return paystackCheckoutUrl(attempt.checkout_url);
    const url = await initializePaystack(email, checkout.price, attempt.reference, id);
    await db.query("UPDATE parcel_checkout_attempts SET checkout_url=$2 WHERE reference=$1", [attempt.reference,url]);
    return url;
  });
}

export async function checkPayment(reference: string, userId?: string, checkoutId?: string) {
  const { rows: [checkout] } = await getDatabase().query<Checkout>(`
    SELECT c.* FROM parcel_checkouts c JOIN parcel_checkout_attempts a ON a.checkout_id=c.id
    WHERE a.reference=$1 AND ($2::text IS NULL OR c.user_id=$2) AND ($3::uuid IS NULL OR c.id=$3)
  `, [reference,userId ?? null,checkoutId ?? null]);
  if (!checkout) return "unknown";
  if (checkout.booking_id) return "paid";
  const status = await verifyPaystack(reference, checkout.price);
  if (status !== "success" && !["failed", "abandoned", "reversed"].includes(status)) return "pending";

  return withBookingTransaction(async db => {
    const { rows: [locked] } = await db.query<Checkout>(
      "SELECT * FROM parcel_checkouts WHERE id=$1 FOR UPDATE", [checkout.id]);
    if (locked.booking_id) return "paid";
    if (status !== "success") {
      await db.query(`
        UPDATE parcel_checkout_attempts SET closed_at=now()
        WHERE reference=$1 AND closed_at IS NULL AND verified_at IS NULL
      `, [reference]);
      return "failed";
    }
    await bookParcel(db, locked);
    await db.query("UPDATE parcel_checkout_attempts SET verified_at=now() WHERE reference=$1", [reference]);
    await db.query("UPDATE parcel_checkouts SET booking_id=id WHERE id=$1", [locked.id]);
    return "paid";
  });
}
