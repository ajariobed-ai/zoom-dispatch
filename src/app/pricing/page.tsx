import Link from "next/link";
import { deliveryPrices, naira, parcelPrices, parcelSizes } from "@/lib/delivery-prices";
import { orderStatuses, statusLabels } from "@/lib/dispatch";

export const metadata = {
  title: "Pricing",
  description: "Compare parcel prices for Ring Road deliveries, parcels across Benin City, and vendor batch pickups. See how to book and track a delivery.",
};

const descriptions = {
  ring: "Send a parcel for same-day pickup and drop-off within Ring Road.",
  city: "Book a rider for one pickup and one recipient across Benin City. Include a nearby landmark for each address.",
  vendor: "Arrange recurring collections from your business when you have several customer orders to send.",
};

export default function PricingPage() {
  return (
    <div className="wrap py-12 sm:py-16">
      <h1 className="mb-8 text-4xl font-extrabold sm:text-5xl">Pricing</h1>
      <div className="grid gap-4 md:grid-cols-3">
        {(["ring", "city", "vendor"] as const).map(key => {
          const { service } = deliveryPrices[key];
          const vendor = key === "vendor";
          return (
            <article key={key} className="owner-card flex flex-col items-start gap-4">
              <h2 className="text-xl font-bold">{service}</h2>
              <p className="text-slate-700">{descriptions[key]}</p>
              {vendor ? <p className="mt-auto font-bold">From {naira(deliveryPrices.vendor.fee)} per parcel</p>
                : <ul className="mt-auto space-y-3">
                  {parcelSizes.map(size => <li key={size}>
                    <strong>{parcelPrices[size].label} · {naira(parcelPrices[size].fee)}</strong>
                    <span className="block text-sm font-normal text-slate-700">{parcelPrices[size].example}</span>
                  </li>)}
                </ul>}
              <Link className="button" href={vendor ? "/vendors/signup" : "/send"}>
                {vendor ? "Arrange vendor pickups" : "Send a parcel"}
              </Link>
            </article>
          );
        })}
      </div>
      <div className="my-6 grid gap-2">
        <p>Planning a delivery with several stops? <a className="text-link" href="https://wa.me/2349114053936">Chat with dispatch on WhatsApp.</a></p>
      </div>
      <section className="owner-card mt-8" aria-labelledby="delivery-stages">
        <h2 id="delivery-stages" className="mb-3 text-2xl font-bold">Delivery stages</h2>
        <p>When you book a parcel, you receive a tracking code in My deliveries. Share it with your recipient so you can both follow its progress.</p>
        <ol className="my-5 flex list-inside list-decimal flex-col gap-2 font-semibold lg:flex-row lg:gap-6">
          {orderStatuses.filter(stage => stage !== "failed").map(stage => <li key={stage}>{statusLabels[stage]}</li>)}
        </ol>
        <Link className="text-link" href="/track">Track a parcel</Link>
        <p className="mt-3">If tracking shows <strong>{statusLabels.failed}</strong>, <Link className="text-link" href="/support">contact dispatch support</Link> for the next step.</p>
      </section>
    </div>
  );
}
