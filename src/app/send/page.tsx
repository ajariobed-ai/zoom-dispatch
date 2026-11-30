import { AccountArrival, type AccountQuery } from "@/components/account-arrival";
import { AccountTrigger } from "@/components/account-popup";
import Link from "next/link";
import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
import { getProfile } from "@/lib/auth";
import { BookingForm } from "./booking-form";

export const metadata = { title: "Send a parcel" };

export default async function SendParcel({ searchParams }: { searchParams: Promise<AccountQuery> }) {
  const profile = await getProfile();
  if (profile === "rider" || profile === "rider-disabled") redirect("/rider");
  return <section className="wrap form-page form-page-narrow">
    <div className="form-intro">
      <h1>Send a parcel</h1>
      <p>Request a rider for one pickup and one recipient.</p>
    </div>
    {profile ? <>
      {profile !== "vendor" && <Link className="text-link" href="/deliveries">My deliveries</Link>}
      <BookingForm id={randomUUID()} />
    </> : <div className="form-card">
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
