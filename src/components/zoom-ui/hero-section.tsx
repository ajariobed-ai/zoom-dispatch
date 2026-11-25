import Image from "next/image";
import Link from "next/link";
import { QuickTrackCard } from "./quick-track-card";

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

            {/* Primary Action Buttons */}
            <div className="w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
              <Link href="/vendors/signup" className="zh-btn zh-btn-primary">
                <span>Vendor Sign-up</span>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>

              <Link href="/track" className="zh-btn zh-btn-secondary">
                <svg className="w-4 h-4 text-[#d7f36a]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <span>Track an Order</span>
              </Link>

              <a
                href="tel:+2348038093392"
                className="zh-btn zh-btn-call sm:hidden"
                aria-label="Call Zoom Dispatch at 0803 809 3392"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <span>Call 0803 809 3392</span>
              </a>
            </div>

            {/* Quick Track Bar on Hero */}
            <div className="w-full max-w-xl">
              <QuickTrackCard />
            </div>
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
