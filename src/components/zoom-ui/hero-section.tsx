import Image from "next/image";
import Link from "next/link";
const quickActions = [
  { href: "/send", title: "Send a parcel", description: "Request a rider for a personal delivery." },
  { href: "/track", title: "Track a Parcel", description: "Look up the latest delivery stage." },
  { href: "/vendors/signup", title: "Sign Up as a Vendor", description: "Apply for scheduled business pickups." },
  { href: "/enquire", title: "Contact & Support", description: "Get a quote or report a problem." },
];

export function HeroSection() {
  return (
    <section className="zh-hero" aria-labelledby="hero-heading">
      <div className="zoom-wrap">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Main Hero Column */}
          <div className="lg:col-span-7 flex flex-col items-start">
            {/* Top badges */}
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="zh-badge zh-badge-lime">
                <span className="zh-badge-dot" aria-hidden="true" />
                Ring Road · Benin City
              </span>
            </div>

            <h1 id="hero-heading" className="zh-hero-title">
              Fast, dependable parcel dispatch in <span>Benin City</span>.
            </h1>

            <p className="zh-hero-subtitle">
              Doorstep deliveries and scheduled vendor pickups built around the
              Benin landmarks you know, with phone support when you need a delivery update.
            </p>

            <nav className="grid w-full gap-3 sm:grid-cols-2" aria-label="Get started">
              {quickActions.map(({ href, title, description }) => (
                <Link key={href} href={href} className="group flex flex-col justify-between gap-2 rounded-xl border border-slate-600 bg-[#142e47] p-3.5 text-white hover:border-[#d7f36a]">
                  <span className="flex items-start justify-between gap-2 font-bold leading-tight">
                    {title}<span className="text-[#d7f36a]" aria-hidden="true">→</span>
                  </span>
                  <span className="body-copy text-slate-300">{description}</span>
                </Link>
              ))}
            </nav>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <div className="zh-route-card">
              <div className="relative aspect-[3/2] overflow-hidden rounded-lg">
                <Image
                  src="/images/hero.webp"
                  alt="A parcel courier preparing for a pickup in Benin City"
                  fill
                  loading="eager"
                  fetchPriority="high"
                  sizes="(min-width: 75rem) 28rem, (min-width: 64rem) 38vw, 92vw"
                  className="object-cover"
                />
              </div>
              <h2 className="mt-4 text-lg font-bold text-white">Delivery stages</h2>
              <ol className="mt-3 flex flex-wrap gap-2 text-xs text-slate-100">
                {["Order received", "Rider assigned", "Picked up", "On the way", "Delivered"].map((stage) => (
                  <li key={stage} className="rounded-md border border-slate-600 bg-slate-800 px-2.5 py-1.5">
                    {stage}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
