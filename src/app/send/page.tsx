import Link from "next/link";
import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { getProfile, getUser } from "@/lib/auth";
import { getVendorApplication } from "@/lib/vendor-account";
import { getVendorPickupRun } from "@/lib/vendor-pickups";
import { naira } from "@/lib/delivery-prices";
import { getUnpaidCheckouts } from "@/lib/parcel-checkout";
import { paystackTestRequested } from "@/lib/paystack";
import { BookingForm } from "./booking-form";

export const metadata = { title: "Send a parcel" };

export default async function SendParcel({ searchParams }: { searchParams: Promise<{ pickupRun?: string | string[] }> }) {
  const user = await getUser();
  if (!user) redirect("/?account=sign-in&profile=client&next=send");
  const profile = await getProfile();
  if (profile === "rider" || profile === "rider-disabled") redirect("/rider");
  if (!profile) redirect("/account");
  const query = await searchParams;
  const pickupRunId = typeof query.pickupRun === "string" ? query.pickupRun : null;
  if (pickupRunId && (profile !== "vendor" || !z.uuid().safeParse(pickupRunId).success)) redirect(profile === "vendor" ? "/vendors/pickups" : "/send");
  if (pickupRunId && (await getVendorApplication(user.id))?.status !== "approved") redirect("/vendors/account");
  const pickupRun = pickupRunId ? await getVendorPickupRun(user.id, pickupRunId) : null;
  if (pickupRunId && (!pickupRun || pickupRun.status !== "confirmed")) redirect("/vendors/pickups");
  const testCheckout = (profile === "client" || profile === "vendor") && paystackTestRequested();
  const showTestPaymentNotice = profile === "client" || profile === "vendor";
  const checkouts = testCheckout ? await getUnpaidCheckouts(user.id) : [];
  return <section className="wrap form-page form-page-narrow">
    <div className="form-intro">
      <h1>{pickupRun ? "Add a delivery to your pickup run" : "Send a parcel"}</h1>
      <p>{pickupRun ? `Pickup on ${pickupRun.scheduled_for}, ${pickupRun.pickup_window_start.slice(0, 5)}–${pickupRun.pickup_window_end.slice(0, 5)}. Each parcel is entered as a separate delivery.` : "Request a rider for one pickup and one recipient."}</p>
    </div>
    {showTestPaymentNotice && paystackTestRequested() && <aside className="owner-card my-4 border-l-4 border-amber-400" aria-label="Paystack test payment notice">
      <strong>Online checkout is in test mode. No real money will be collected.</strong>
      <p className="mt-1">A booking appears in My deliveries only after Paystack confirms the test payment.</p>
      {process.env.VERCEL_ENV === "production" && <p className="mt-1"><strong>Test bookings are not sent to riders.</strong></p>}
    </aside>}
    {checkouts.length > 0 && <section aria-labelledby="unfinished-checkouts" className="my-4">
      <h2 id="unfinished-checkouts">Unpaid test checkouts</h2>
      <p>These are not delivery orders yet. They appear in My deliveries only after Paystack confirms the test payment. No real money is collected.</p>
      <ul>{checkouts.map(checkout => <li key={checkout.id}>
        <Link className="text-link inline-block py-2" href={`/send/checkout/${checkout.id}`}>
          Unpaid · {checkout.recipient} · {naira(checkout.price)} · Continue test payment
        </Link>
      </li>)}</ul>
    </section>}
    <BookingForm id={randomUUID()} testCheckout={testCheckout} pickupRunId={pickupRunId} pickupAddress={pickupRun?.pickup_address} />
    {profile === "vendor" && (
      <p className="my-4"><Link className="text-link" href="/send/batch">Arrange a batch or recurring pickup</Link></p>
    )}
  </section>;
}
