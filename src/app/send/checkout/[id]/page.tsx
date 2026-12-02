import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { getUser } from "@/lib/auth";
import { naira } from "@/lib/delivery-prices";
import { getCheckout } from "@/lib/parcel-checkout";
import { paystackTestRequested } from "@/lib/paystack";
import { updateCheckout } from "./actions";

export const metadata = { title: "Test checkout", robots: { index: false, follow: false } };

export default async function CheckoutPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ canceled?: string; result?: string }>;
}) {
  const user = await getUser();
  if (!user) redirect("/sign-in?next=send");
  const { id } = await params;
  if (!paystackTestRequested() || !z.uuid().safeParse(id).success) notFound();
  const checkout = await getCheckout(id, user.id);
  if (!checkout) notFound();
  if (checkout.booking_id) redirect("/deliveries");
  const { canceled, result } = await searchParams;
  const message = canceled === "1" ? "Payment was not completed. No delivery order has been created. You can resume the test payment when you’re ready."
    : result === "failed" ? "Paystack did not confirm payment. No delivery order has been created. You can try again."
    : result === "unavailable" ? "We couldn’t reach Paystack to check this payment. No delivery order has been created. Try again in a moment."
    : checkout.reference ? "Payment is not confirmed yet. Your delivery will not appear in My deliveries until Paystack confirms the test payment."
    : "Test payment has not started. Your delivery is not in My deliveries yet.";
  const paymentStatus = canceled === "1" || result === "failed" ? "Not paid"
    : result === "unavailable" ? "Unable to verify"
    : checkout.reference ? "Awaiting confirmation" : "Not started";
  return <section className="wrap form-page form-page-narrow">
    <div className="form-intro">
      <h1>Paystack test checkout</h1>
      <p><strong>Test mode only · No real money will be collected.</strong></p>
    </div>
    <div className="form-card">
      <p><strong>Price: {naira(checkout.price)}</strong></p>
      <p><strong>Payment status: {paymentStatus}</strong></p>
      <p role="status" aria-live="polite">{message}</p>
      <p>Only a confirmed Paystack test payment creates the booking. It remains a test booking and will not be dispatched on the live site.</p>
      <form className="actions my-4" action={updateCheckout.bind(null, id)}>
        <button className="button" name="command" value="resume">
          {checkout.can_resume ? "Resume test payment" : "Start test payment"}
        </button>
        {checkout.reference && <button className="text-link px-3" name="command" value="check">Check test payment</button>}
      </form>
      <Link className="text-link" href="/send">Back to booking</Link>
    </div>
  </section>;
}
