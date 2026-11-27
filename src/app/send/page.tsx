import { AccountArrival, type AccountQuery } from "@/components/account-arrival";
import { AccountTrigger } from "@/components/account-popup";
import Link from "next/link";
import { randomUUID } from "node:crypto";
import { getProfile } from "@/lib/auth";
import { deliveryPrices, naira } from "@/lib/delivery-prices";
import { BookingForm } from "./booking-form";

export const metadata = { title: "Send a parcel" };

export default async function SendParcel({ searchParams }: { searchParams: Promise<AccountQuery> }) {
  const profile = await getProfile();
  return <section className="wrap form-page form-page-narrow">
    <div className="form-intro"><h1>Send a parcel</h1><p>Request a rider for one pickup and one recipient.</p>
      <p>Planning a large delivery or several stops? <a className="text-link" href="https://wa.me/2349114053936">Chat with dispatch on WhatsApp.</a></p>
    </div>
    {profile ? <>
      <Link className="text-link" href="/deliveries">My deliveries</Link>
      <BookingForm id={randomUUID()} />
    </> : <div className="form-card">
      <p>Ring Road from {naira(deliveryPrices.ring.fee)} · Across Benin City from {naira(deliveryPrices.city.fee)}</p>
      <AccountTrigger className="button" booking>Sign in to request a rider</AccountTrigger>
      <AccountTrigger className="text-link" mode="sign-up" profile="client" booking>Create a customer account</AccountTrigger>
      <AccountArrival query={await searchParams} booking />
    </div>}
    {(!profile || profile === "vendor") && (
      <p className="my-4"><Link className="text-link" href="/vendors/signup">Vendor batch pickup from {naira(deliveryPrices.vendor.fee)} per parcel</Link></p>
    )}
  </section>;
}
