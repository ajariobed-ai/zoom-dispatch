import Link from "next/link";

export function VendorCtaSection() {
  return (
    <section className="py-12 sm:py-16 bg-[#102539] text-white relative overflow-hidden" aria-labelledby="vendor-cta-heading">
      <div className="zoom-wrap relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          <span className="zh-badge zh-badge-lime mb-3">
            For Online Sellers & Boutique Stores
          </span>

          <h2 id="vendor-cta-heading" className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight mb-4">
            Grow your business with reliable Benin City dispatch.
          </h2>

          <p className="text-sm sm:text-base text-slate-300 mb-8 max-w-xl mx-auto leading-relaxed">
            Sign up to tell Zoom Dispatch where you sell, where to collect your parcels, and how often you need pickups.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/vendors/signup" className="zh-btn zh-btn-primary w-full sm:w-auto">
              <span>Sign Up as a Vendor</span>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>

            <Link href="/enquire" className="zh-btn zh-btn-secondary w-full sm:w-auto">
              <span>Talk to Dispatch First</span>
            </Link>

            <a
              href="tel:+2348038093392"
              className="zh-btn zh-btn-call w-full sm:w-auto"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              <span>0803 809 3392</span>
            </a>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-700/60 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#d7f36a]" />
              Ring Road, Benin City Desk
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#d7f36a]" />
              Batch Pickup Scheduling
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#d7f36a]" />
              Transparent Milestone Updates
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
