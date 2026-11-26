import { DispatchContact } from "@/components/dispatch-contact";
import Link from "next/link";

export function HowItWorksSection() {
  const steps = [
    {
      num: "01",
      title: "Address & Landmark",
      desc: "Prepare sender and recipient contact numbers, exact pickup/drop-off locations, and a recognizable Benin landmark for each stop (e.g. Ring Road roundabout, UNIBEN Gate, Airport junction, or nearby bank).",
      tag: "Required for fast dispatch",
    },
    {
      num: "02",
      title: "Book & Rider Assignment",
      desc: <>To arrange a delivery, contact dispatch. <DispatchContact /> Vendors can register their business to discuss recurring pickups.</>,
      tag: "Order code generated",
    },
    {
      num: "03",
      title: "Track Milestone Stages",
      desc: "Delivery updates follow the parcel from order received through rider assignment, pickup, and handover. Call dispatch for your current status.",
      tag: "Doorstep delivery confirmation",
    },
  ];

  return (
    <section id="send" className="py-12 sm:py-16 bg-white border-y border-slate-200" aria-labelledby="how-it-works-heading">
      <div className="zoom-wrap">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <p className="text-xs font-bold uppercase tracking-widest text-[#102539] mb-1.5 inline-block px-3 py-1 bg-slate-100 rounded-full">
            Simple 3-Step Process
          </p>
          <h2 id="how-it-works-heading" className="text-2xl sm:text-3xl font-extrabold text-[#102539] tracking-tight">
            How to send a parcel with Zoom Dispatch
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-2">
            What to prepare before booking and how to check on your parcel after pickup.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          {steps.map((st, i) => (
            <div
              key={i}
              className="bg-[#f8fafc] border border-slate-200 rounded-xl p-6 relative flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-2xl font-black text-[#102539] bg-[#d7f36a] px-2.5 py-0.5 rounded-md">
                    {st.num}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500 bg-white border border-slate-200 px-2.5 py-0.5 rounded-full">
                    {st.tag}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-[#102539] mb-2">
                  {st.title}
                </h3>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {st.desc}
                </p>
              </div>

              {i === 0 && (
                <div className="mt-5 pt-3 border-t border-slate-200/70 text-[11px] text-slate-500">
                  💡 <span className="font-semibold text-slate-700">Tip:</span> Clear landmarks help the rider find each stop.
                </div>
              )}
              {i === 1 && (
                <div className="mt-5 pt-3 border-t border-slate-200/70 text-[11px] text-slate-500">
                  📦 <span className="font-semibold text-slate-700">Vendors:</span> Register once to schedule recurring pickups easily.
                </div>
              )}
              {i === 2 && (
                <div className="mt-5 pt-3 border-t border-slate-200/70 text-[11px] text-slate-500">
                  📱 <span className="font-semibold text-slate-700">Updates:</span> Keep your order code handy when you call for an update.
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link href="/enquire" className="zh-btn zh-btn-primary">
            Contact Dispatch to Book
          </Link>
          <Link href="/vendors/signup" className="zh-btn zh-btn-outline-dark">
            Vendor Sign-up Form
          </Link>
        </div>
      </div>
    </section>
  );
}
