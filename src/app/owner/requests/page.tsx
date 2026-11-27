import { requireOwner } from "@/lib/auth";
import { getDatabase } from "@/lib/db";
import { addressSummary, type DispatchAddress } from "@/lib/dispatch";
import { deliveryPrices, naira } from "@/lib/delivery-prices";
import { OwnerDate, OwnerShell } from "../owner-shell";
import { ReviewForm } from "./review-form";

export const metadata = { title: "New customer requests", robots: { index: false } };

export default async function Requests() {
  await requireOwner();
  const { rows } = await getDatabase().query<{ id:string; category:"ring"|"city"; starting_fee:number;
    pickup:DispatchAddress; dropoff:DispatchAddress; parcel:string; recipient:string; created_at:Date
  }>("SELECT * FROM rider_requests WHERE status='pending' ORDER BY created_at");
  return <OwnerShell active="/owner/requests"><h1>New customer requests</h1>
    <div className="owner-list">{rows.length ? rows.map(r => <article key={r.id} className="owner-card owner-list">
      <h2>Delivery to {r.recipient}</h2><p>{r.parcel}</p>
      <p>{deliveryPrices[r.category].service} · From {naira(r.starting_fee)}</p><OwnerDate value={r.created_at} />
      <div className="owner-grid owner-two">{(["pickup","dropoff"] as const).map(stop => <div key={stop}>
        <strong>{stop === "pickup" ? "Pickup" : "Drop-off"}</strong><p className="whitespace-pre-line">{addressSummary(r[stop])}</p>
      </div>)}</div>
      <ReviewForm id={r.id} startingFee={r.starting_fee} />
    </article>) : <p>No customer requests are awaiting confirmation.</p>}</div>
  </OwnerShell>;
}
