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
  const message = canceled === "1" ? "Checkout was canceled. You can resume when you’re ready."
    : result === "failed" ? "Paystack reported that payment did not complete. You can try again."
    : result === "unavailable" ? "We couldn’t reach Paystack. Try again in a moment."
    : "Payment has not been confirmed yet.";
  return <section className="wrap form-page form-page-narrow">
    <div className="form-intro">
      <h1>Paystack test checkout</h1>
      <p>No real money will be collected.</p>
    </div>
    <div className="form-card">
      <p><strong>Price: {naira(checkout.price)}</strong></p>
      <p role="status">{message}</p>
      <p>Your delivery will appear in Orders once payment is confirmed.</p>
      <form className="actions my-4" action={updateCheckout.bind(null, id)}>
        <button className="button" name="command" value="resume">
          {checkout.can_resume ? "Resume checkout" : "Open checkout"}
        </button>
        {checkout.reference && <button className="text-link px-3" name="command" value="check">Check payment</button>}
      </form>
      <Link className="text-link" href="/send">Back to booking</Link>
    </div>
  </section>;
}
