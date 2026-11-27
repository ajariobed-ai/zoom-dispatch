"use client";

import { useEffect, useRef } from "react";
import "./stage-guide.css";
import Link from "next/link";

export function TrackingExplainerSection() {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const timeline = list.current!;
    const dots = Array.from(timeline.querySelectorAll<HTMLElement>(".guide-dot"));
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    function draw() {
      frame = 0;
      if (motion.matches) {
        delete timeline.dataset.animated;
        return;
      }
      const centres = dots.map(dot => {
        const rect = dot.getBoundingClientRect();
        return rect.top + rect.height / 2;
      });
      const midpoint = window.innerHeight / 2;
      timeline.dataset.animated = "true";
      dots.forEach((dot, index) => {
        const row = dot.parentElement!;
        row.toggleAttribute("data-reached", midpoint >= centres[index]);
        if (index + 1 < centres.length) {
          const length = centres[index + 1] - centres[index];
          row.style.setProperty("--segment-length", length + "px");
          row.style.setProperty("--segment-fill", String(Math.min(1, Math.max(0, (midpoint - centres[index]) / length))));
        }
      });
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    const resize = new ResizeObserver(schedule);
    resize.observe(timeline);
    resize.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", schedule);
    schedule();
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
    };
  }, []);

  const stages = [
    {
      key: "order_received",
      title: "Order Received",
      desc: "Dispatch has logged the parcel, pickup/drop-off addresses, and landmarks into the dispatch ledger.",
      statusType: "Initial stage",
    },
    {
      key: "rider_assigned",
      title: "Rider Assigned",
      desc: "A specific Benin route rider has been dispatched to collect the parcel from the vendor or sender.",
      statusType: "Dispatch progress",
    },
    {
      key: "picked_up",
      title: "Picked Up",
      desc: "The rider has physically verified and collected the package. It is safely in our courier transport.",
      statusType: "In transit",
    },
    {
      key: "on_the_way",
      title: "On the Way",
      desc: "The rider is en route toward the recipient's landmark and destination address in Benin City.",
      statusType: "Out for delivery",
    },
    {
      key: "delivered",
      title: "Delivered",
      desc: "The parcel has been handed over, confirmed with recipient contact, and logged as completed.",
      statusType: "Completed",
    },
    {
      key: "failed",
      title: "Delivery issue",
      desc: "If the recipient is unreachable or the address cannot be accessed, dispatch pauses and contacts the sender.",
      statusType: "Resolution required",
    },
  ];

  return (
    <section id="tracking" className="py-12 sm:py-16 bg-white border-b border-slate-200" aria-labelledby="tracking-heading">
      <div className="zoom-wrap">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-widest text-[#102539] mb-1.5 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#102539]" />
              How Tracking Works
            </p>
            <h2 id="tracking-heading" className="text-2xl sm:text-3xl font-extrabold text-[#102539] tracking-tight mb-3">
              How delivery updates work
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mb-4 leading-relaxed">
              Use your order code to see the latest stage recorded by dispatch.
            </p>

            <div className="zh-callout mb-6">
              <strong className="block text-xs font-bold text-[#1a3809] mb-1">
                Keep your order code handy
              </strong>
              <p className="text-xs text-[#294a15]">
                Enter your order code on the tracking page, or give it to dispatch when you call.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Link href="/track" className="zh-btn zh-btn-primary">
                Open Tracking Page
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>
              <Link href="/support" className="zh-btn zh-btn-outline-dark">
                Enquire About an Order
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-[#f8fafc] border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-[#102539]">
                  Standard Tracking Stages
                </span>
                <span className="text-[11px] font-semibold text-slate-500">
                  Public Stage Progression
                </span>
              </div>

              <ol id="standard-tracking-stages" className="stage-guide" aria-label="Standard Tracking Stages" ref={list} role="list">
                {stages.map((st, i) => (
                  <li key={st.key}>
                    {st.key !== "failed" && <span className="guide-dot" aria-hidden="true">{i + 1}</span>}
                    <div
                    className={`p-3 rounded-lg border text-xs transition-all ${
                      st.key === "delivered"
                        ? "bg-emerald-50/70 border-emerald-200"
                        : st.key === "failed"
                        ? "bg-rose-50/60 border-rose-200 text-slate-700"
                        : "bg-white border-slate-200"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <span className="font-bold text-[#102539]">
                        {st.title}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                        {st.statusType}
                      </span>
                    </div>
                    <p className="text-slate-600 text-[11px] leading-relaxed">
                      {st.desc}
                    </p>
                  </div>
                  </li>
                ))}
              </ol>

              <div className="mt-4 pt-3 border-t border-slate-200 text-[11px] text-slate-500 flex items-center justify-between">
                <span>Stages update in sequence from initial pickup to final drop-off.</span>
                <span className="font-mono text-[10px] text-slate-400">Ring Road Desk</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
