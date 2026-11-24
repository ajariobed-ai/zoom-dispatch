import Link from "next/link";

export function ContactStripSection() {
  return (
    <section id="contact" className="py-12 bg-white border-t border-slate-200" aria-labelledby="contact-heading">
      <div className="zoom-wrap">
        <div className="bg-[#0b1b2b] text-white rounded-2xl p-6 sm:p-10 border border-slate-800 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-7">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#d7f36a] block mb-2">
                Direct Dispatch Center
              </span>
              <h2 id="contact-heading" className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-2">
                Zoom Dispatch Desk at Ring Road
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mb-6 leading-relaxed max-w-lg">
                Need to arrange a custom delivery route, request rate information, or check on a parcel in transit? Reach out directly to our central dispatch team in Benin City.
              </p>

              <div className="space-y-2.5 text-xs text-slate-300">
                <div className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-md bg-slate-800 flex items-center justify-center text-[#d7f36a] text-xs">
                    📍
                  </span>
                  <span><strong>Location:</strong> Ring Road, Benin City, Edo State, Nigeria</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-md bg-slate-800 flex items-center justify-center text-[#d7f36a] text-xs">
                    📞
                  </span>
                  <span><strong>Direct Line:</strong> <a href="tel:+2348038093392" className="text-[#d7f36a] font-bold hover:underline">0803 809 3392</a></span>
                </div>
              </div>
            </div>

            <div className="md:col-span-5 flex flex-col gap-3">
              <a
                href="tel:+2348038093392"
                className="zh-btn zh-btn-primary w-full text-center"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <span>Call 0803 809 3392</span>
              </a>

              <Link
                href="/enquire"
                className="zh-btn zh-btn-secondary w-full text-center"
              >
                <span>Enquiry information</span>
              </Link>

              <Link
                href="/track"
                className="zh-btn zh-btn-outline-dark w-full text-center text-white border-slate-700 hover:bg-slate-800"
              >
                <span>Track an Order Code</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
