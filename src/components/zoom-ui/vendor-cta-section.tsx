import Link from "next/link";

export function VendorCtaSection() {
  return (
    <section id="vendor-pickups" className="pt-8 pb-6 bg-[#102539] text-white relative overflow-hidden" aria-labelledby="vendor-cta-heading">
      <div className="zoom-wrap relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          <span className="zh-badge zh-badge-lime mb-3">
            For Online Sellers & Boutique Stores
          </span>

          <h2 id="vendor-cta-heading" className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Grow your business with reliable Benin City dispatch.
          </h2>

          <Link href="/vendors/signup" className="zh-btn zh-btn-primary mt-4">
            Arrange vendor pickups
          </Link>
        </div>
      </div>
    </section>
  );
}
