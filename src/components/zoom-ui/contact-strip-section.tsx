import { DispatchContact } from "@/components/dispatch-contact";
import { DispatchEmail } from "@/components/dispatch-email";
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
                <DispatchEmail />
              </div>
            </div>

            <div className="md:col-span-5 flex flex-col gap-3">
              <DispatchContact className="zh-btn zh-btn-primary w-full text-center" />

              <Link
                href="/support"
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
