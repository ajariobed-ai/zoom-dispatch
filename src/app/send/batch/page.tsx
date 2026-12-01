import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DispatchContact } from "@/components/dispatch-contact";
import { getProfile } from "@/lib/auth";

export const metadata: Metadata = { title: "Batch and recurring pickups" };

export default async function BatchPickupPage() {
  if (await getProfile() === "client") redirect("/send");
  return (
    <section className="wrap form-page form-page-narrow">
      <div className="form-intro">
        <h1>Batch and recurring pickups</h1>
        <p>Arrange one pickup for several parcels going to the same drop-off, or set up regular pickups for your business.</p>
      </div>
      <div className="form-card">
        <h2>Arrange your pickup with dispatch</h2>
        <p className="mt-2">Have these details ready so dispatch can confirm availability and give you a quote.</p>
        <ul className="my-4 list-disc space-y-2 pl-5">
          <li>How many parcels you’re sending and their approximate sizes.</li>
          <li>The pickup and shared drop-off addresses, with nearby landmarks.</li>
          <li>Your preferred pickup date, or the days you need recurring pickups.</li>
        </ul>
        <div className="flex flex-wrap gap-2">
          <DispatchContact className="button" />
        </div>
      </div>
      <Link className="text-link mt-4 inline-block" href="/send">Back to Send a parcel</Link>
    </section>
  );
}
