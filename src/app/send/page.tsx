import { AccountArrival, type AccountQuery } from "@/components/account-arrival";
import { AccountTrigger } from "@/components/account-popup";
import Link from "next/link";
import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
import { getProfile, getUser } from "@/lib/auth";
import { naira } from "@/lib/delivery-prices";
import { getUnpaidCheckouts } from "@/lib/parcel-checkout";
import { paystackTestRequested } from "@/lib/paystack";
import { BookingForm } from "./booking-form";

export const metadata = { title: "Send a parcel" };

export default async function SendParcel({ searchParams }: { searchParams: Promise<AccountQuery> }) {
  const profile = await getProfile();
  if (profile === "rider" || profile === "rider-disabled") redirect("/rider");
  const testCheckout = (profile === "client" || profile === "vendor") && paystackTestRequested();
  const user = testCheckout ? await getUser() : null;
  const checkouts = user ? await getUnpaidCheckouts(user.id) : [];
  return <section className="wrap form-page form-page-narrow">
    <div className="form-intro">
      <h1>Send a parcel</h1>
      <p>Request a rider for one pickup and one recipient.</p>
    </div>
    {checkouts.length > 0 && <section aria-labelledby="unfinished-checkouts" className="my-4">
      <h2 id="unfinished-checkouts">Unfinished test checkouts</h2>
      <ul>{checkouts.map(checkout => <li key={checkout.id}>
        <Link className="text-link inline-block py-2" href={`/send/checkout/${checkout.id}`}>
          Resume checkout for {checkout.recipient} · {naira(checkout.price)}
        </Link>
      </li>)}</ul>
    </section>}
    {profile ? <BookingForm id={randomUUID()} testCheckout={testCheckout} /> : <div className="form-card">
      <p><Link className="text-link" href="/pricing">View pricing</Link></p>
      <AccountTrigger className="button" booking>Sign in to request a rider</AccountTrigger>
      <AccountTrigger className="text-link" mode="sign-up" profile="client" booking>Create a customer account</AccountTrigger>
      <AccountArrival query={await searchParams} booking />
    </div>}
    {!profile && (
      <p className="my-4"><Link className="text-link" href="/vendors/signup">Arrange vendor batch pickup</Link></p>
    )}
    {profile === "vendor" && (
      <p className="my-4"><Link className="text-link" href="/send/batch">Arrange a batch or recurring pickup</Link></p>
    )}
  </section>;
}
