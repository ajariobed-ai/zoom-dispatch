import { DispatchContact } from "@/components/dispatch-contact";
import Image from "next/image";
import Link from "next/link";

import { deliveryPrices, naira } from "@/lib/delivery-prices";

export function ServicesSection() {
  const services = [
    {
      id: "vendor-pickups",
      image: "vendor-pickup",
      badge: "For Sellers & Shops",
      badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
      title: "Vendor Pickups & Scheduled Dispatch",
      desc: "Register your business to arrange scheduled batch pickups for your customer orders. Ideal for Instagram merchants, boutique fashion stores, and local distributors in Benin City.",
      highlights: [
        "Ask about batch collections from your location",
        "Keep your order code for delivery updates",
        "Riders familiar with Benin market and boutique hubs",
      ],
      ctaText: "Register as a Vendor",
      ctaLink: "/vendors/signup",
      accent: "#102539",
    },
    {
      id: "parcel-delivery",
      image: "city-delivery",
      badge: "Personal & Business",
      badgeColor: "bg-blue-100 text-blue-800 border-blue-200",
      title: "Point-to-Point City Parcel Delivery",
      desc: "Send a package across Benin City with confidence. Provide sender details, receiver details, and a clear nearby landmark so our rider can navigate directly to the doorstep.",
      highlights: [
        "Reliable pickup and drop-off across Benin corridors",
        "Landmark verification prevents unnecessary phone delays",
        "Handles documents, parcels, retail goods, and essentials",
      ],
      ctaText: "Enquire for Delivery",
      ctaLink: "/support",
      accent: "#24527a",
    },
    {
      id: "tracking-support",
      image: "tracking-support",
      badge: "Tracking & Support",
      badgeColor: "bg-amber-100 text-amber-800 border-amber-200",
      title: "Milestone Tracking & Direct Support",
      desc: "Contact the Ring Road dispatch desk for delivery updates or help with a late, damaged, or missing parcel.",
      highlights: [
        "Delivery stages from order received to handover",
        <DispatchContact key="dispatch-contact" />,
        "Dedicated enquiry and complaints support desk",
      ],
      ctaText: "Track Your Order",
      ctaLink: "/track",
      accent: "#78350f",
    },
  ];

  return (
    <section id="services" className="py-12 sm:py-16 bg-[#f6f8fa]" aria-labelledby="services-heading">
      <div className="zoom-wrap">
        <div className="max-w-2xl mb-8 sm:mb-12">
          <p className="text-xs font-bold uppercase tracking-widest text-[#102539] mb-1.5 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#102539]" />
            Core Capabilities
          </p>
          <h2 id="services-heading" className="text-2xl sm:text-3xl font-extrabold text-[#102539] tracking-tight">
            Dispatch services tailored for Benin City businesses.
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            Whether you run an active social commerce brand or need a single package delivered across town, Zoom Dispatch delivers with accountability.
          </p>
        </div>

        <section className="zh-card mb-6" aria-labelledby="delivery-prices-heading">
          <h3 id="delivery-prices-heading" className="text-lg font-bold text-[#102539]">
            Delivery prices
          </h3>
          <dl className="mt-3 divide-y divide-slate-200">
            {Object.entries(deliveryPrices).map(([key, { service, fee }]) => (
              <div key={service} className="flex flex-col gap-1 py-3 last:pb-0 sm:flex-row sm:items-baseline sm:justify-between">
                <dt className="text-sm text-slate-700">{service}</dt>
                <dd className="whitespace-nowrap font-bold text-[#102539]">From {naira(fee)}{key === "vendor" ? " per parcel" : ""}</dd>
              </div>
            ))}
          </dl>
          <Link className="text-link mt-4 inline-block" href="/services">View full services and pricing</Link>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {services.map((svc) => (
            <article
              key={svc.id}
              className="zh-card flex flex-col justify-between border-t-4"
              style={{ borderTopColor: svc.accent }}
            >
              <div>
                <div className="relative mb-4 aspect-[3/2] overflow-hidden rounded-lg bg-slate-100">
                  <Image
                    src={`/images/${svc.image}.webp`}
                    alt=""
                    fill
                    sizes="(min-width: 75rem) 20rem, (min-width: 48rem) 27vw, 90vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${svc.badgeColor}`}>
                    {svc.badge}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-[#102539] mb-2 leading-snug">
                  {svc.title}
                </h3>

                <p className="text-xs sm:text-sm text-slate-600 mb-4 leading-relaxed">
                  {svc.desc}
                </p>

                <ul className="space-y-2 mb-6">
                  {svc.highlights.map((h, idx) => (
                    <li key={idx} className="text-xs text-slate-700 flex items-start gap-2">
                      <svg className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100 mt-auto">
                <Link
                  href={svc.ctaLink}
                  className="zh-btn zh-btn-outline-dark w-full text-xs font-bold py-2.5"
                >
                  <span>{svc.ctaText}</span>
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
