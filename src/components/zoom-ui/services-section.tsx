import Image from "next/image";
import Link from "next/link";

export function ServicesSection() {
  const services = [
    {
      id: "vendor-pickups",
      image: "vendor-pickup",
      badge: "For Sellers & Shops",
      badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
      title: "Vendor Pickups & Scheduled Dispatch",
      desc: "Schedule recurring pickups for your customer orders.",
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
      desc: "Send documents, parcels, and retail goods across Benin City.",
      ctaText: "Enquire for Delivery",
      ctaLink: "/send",
      accent: "#24527a",
    },
    {
      id: "tracking-support",
      image: "tracking-support",
      badge: "Tracking & Support",
      badgeColor: "bg-amber-100 text-amber-800 border-amber-200",
      title: "Milestone Tracking & Direct Support",
      desc: "Check your parcel’s latest delivery stage or get help with a delivery problem.",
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
          <Link className="text-link mt-4 inline-block" href="/pricing">View pricing</Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
          {services.map((svc) => (
            <article
              key={svc.id}
              className="zh-card zh-service-card flex flex-col border-t-4"
              style={{ borderTopColor: svc.accent }}
            >
              <div className="relative mb-3 aspect-[2/1] overflow-hidden rounded-lg bg-slate-100 md:mb-4 md:aspect-[3/2]">
                <Image
                  src={`/images/${svc.image}.webp`}
                  alt=""
                  fill
                  sizes="(min-width: 75rem) 20rem, (min-width: 48rem) 27vw, 90vw"
                  className="object-cover"
                />
              </div>

              <span className={`self-start mb-2 text-[11px] font-bold px-2.5 py-0.5 rounded-full border md:mb-3 ${svc.badgeColor}`}>
                {svc.badge}
              </span>

              <h3 className="text-lg font-bold text-[#102539] mb-1 leading-snug md:mb-2">
                {svc.title}
              </h3>

              <p className="text-slate-600 mb-3">
                {svc.desc}
              </p>

              <Link
                href={svc.ctaLink}
                className="zh-btn zh-btn-outline-dark w-full md:mt-auto"
              >
                <span>{svc.ctaText}</span>
                <svg aria-hidden="true" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
