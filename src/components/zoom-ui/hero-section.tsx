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

          {/* Route Visual Column */}
          <div className="lg:col-span-5">
            <div className="zh-route-card">
              <div className="flex items-center justify-between pb-3 border-b border-slate-700/60 mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#d7f36a]" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Example Delivery Journey
                  </span>
                </div>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-[#d7f36a] border border-slate-700">
                  Sample Route #ZD-2026
                </span>
              </div>

              {/* Landmark origin & destination */}
              <div className="bg-[#0e2133] p-3.5 rounded-lg border border-slate-700/50 mb-3 space-y-2.5 text-xs">
                <div className="flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-[#d7f36a] mt-1 shrink-0" />
                  <div className="flex-1">
                    <div className="text-slate-400 text-[11px] font-semibold uppercase">Pickup Point</div>
                    <div className="text-white font-bold">Ring Road Hub / Oba Market Junction</div>
                    <div className="text-slate-400 text-[11px]">Vendor Storefront Collection</div>
                  </div>
                </div>

                <div className="pl-1 text-slate-600 text-xs font-mono">↓ Landmark routing via Sapele / Airport Rd</div>

                <div className="flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 mt-1 shrink-0" />
                  <div className="flex-1">
                    <div className="text-slate-400 text-[11px] font-semibold uppercase">Drop-off Destination</div>
                    <div className="text-white font-bold">GRA / Boundary Road Junction</div>
                    <div className="text-slate-400 text-[11px]">Direct Customer Delivery</div>
                  </div>
                </div>
              </div>

              {/* 5-Stage Visual Timeline */}
              <div className="pt-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Public Status Milestones
                </div>
                <div className="grid grid-cols-5 gap-1 text-center">
                  <div className="p-1.5 rounded bg-slate-800/80 border border-[#d7f36a]/40">
                    <span className="block text-[10px] text-[#d7f36a] font-bold">1. Logged</span>
                    <span className="text-[9px] text-slate-400">Received</span>
                  </div>
                  <div className="p-1.5 rounded bg-slate-800/80 border border-[#d7f36a]/40">
                    <span className="block text-[10px] text-[#d7f36a] font-bold">2. Assigned</span>
                    <span className="text-[9px] text-slate-400">Rider</span>
                  </div>
                  <div className="p-1.5 rounded bg-slate-800/80 border border-[#d7f36a]/40">
                    <span className="block text-[10px] text-[#d7f36a] font-bold">3. Picked Up</span>
                    <span className="text-[9px] text-slate-400">In transit</span>
                  </div>
                  <div className="p-1.5 rounded bg-[#163a2a] border border-emerald-400/60 shadow-sm">
                    <span className="block text-[10px] text-emerald-300 font-bold">4. On Way</span>
                    <span className="text-[9px] text-emerald-200">Current</span>
                  </div>
                  <div className="p-1.5 rounded bg-slate-800/50 border border-slate-700/50 opacity-60">
                    <span className="block text-[10px] text-slate-400 font-bold">5. Delivered</span>
                    <span className="text-[9px] text-slate-500">Doorstep</span>
                  </div>
                </div>
              </div>

              {/* Call support note */}
              <div className="mt-3.5 pt-3 border-t border-slate-700/50 flex items-center justify-between text-xs text-slate-300">
                <span>Direct Dispatch Support:</span>
                <a href="tel:+2348038093392" className="text-[#d7f36a] font-bold hover:underline">
                  0803 809 3392
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
