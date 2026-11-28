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
            Sign up to arrange recurring pickups from your shop or business.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/vendors/signup" className="zh-btn zh-btn-primary w-full sm:w-auto">
              <span>Sign Up as a Vendor</span>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
