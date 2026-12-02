"use client";

import { DispatchContact } from "@/components/dispatch-contact";

import { useState } from "react";
import Link from "next/link";

interface FaqItem {
  question: string;
  answer: React.ReactNode;
}

export function FaqSection({ testCheckout, productionTestCheckout }: {
  testCheckout: boolean;
  productionTestCheckout: boolean;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  const faqs: FaqItem[] = [
    {
      question: "What areas do you cover?",
      answer:
        <>We’re based on Ring Road and serve Benin City. Contact dispatch to confirm your pickup and drop-off areas. A nearby landmark for each address helps us check your route. <DispatchContact /></>,
    },
    {
      question: "Can you deliver the same day?",
      answer:
        <>Same-day delivery may be available. Ask dispatch to confirm availability for your route before booking. <DispatchContact /></>,
    },
    {
      question: "How do I track my order or my rider?",
      answer:
        <>Enter your order code on the <Link className="text-link" href="/track">Track page</Link> to see the latest delivery stage recorded by dispatch. For help reaching your rider, <Link className="text-link" href="/support">contact dispatch</Link>.</>,
    },
    {
      question: "How much will it cost?",
      answer:
        <>Small parcels cost ₦1,500 and Large parcels cost ₦6,000. Confirm the size when you book. See our <Link className="text-link" href="/pricing">Pricing page</Link> for vendor batch pickup rates.</>,
    },
    {
      question: "How do I send a package?",
      answer:
        <>Open <Link className="text-link" href="/send">Send a parcel</Link>. Have the pickup and drop-off addresses, a reachable phone number and clear landmark for each stop, and a brief description of the parcel ready.</>,
    },
    {
      question: "Can I pay on delivery?",
      answer:
        testCheckout
          ? <>Online Paystack checkout is currently in test mode. No real money is collected.{productionTestCheckout && " Test bookings are not sent to riders."} Contact dispatch to arrange a real delivery and confirm payment options. <DispatchContact /></>
          : <>Contact dispatch before booking to confirm which payment options are available for your delivery. <DispatchContact /></>,
    },
    {
      question: "Is my item safe if it is fragile or valuable?",
      answer:
        <>Contact dispatch before booking to confirm whether we can carry the item and what packing or handling it needs. <DispatchContact /></>,
    },
    {
      question: "Can I change the address or cancel?",
      answer:
        <>Contact dispatch as soon as possible with your order code. The team can check whether the address can still be changed or the delivery cancelled. <DispatchContact /></>,
    },
  ];

  return (
    <section id="faq" className="py-12 sm:py-16 bg-[#f6f8fa]" aria-labelledby="faq-heading">
      <div className="wrap">
        <div className="max-w-2xl mb-8">
          <h1 id="faq-heading" className="text-4xl sm:text-5xl font-extrabold text-[#102539] tracking-tight">
            Frequently asked questions
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-2">
            Everything you need to know about preparing parcels, vendor schedules, landmarks, and delivery milestones.
          </p>
        </div>

        {/* Accordion List */}
        <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-200 shadow-sm overflow-hidden">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={idx} className="p-4 sm:p-5">
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  className="w-full flex items-start justify-between gap-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3b83de]"
                  aria-expanded={isOpen}
                >
                  <div className="flex-1">
                    <span className="text-sm sm:text-base font-bold text-[#102539] hover:text-[#1e4d77] block">
                      {faq.question}
                    </span>
                  </div>
                  <span className="p-1 rounded bg-slate-100 text-slate-600 shrink-0 mt-0.5">
                    <svg
                      className={`w-4 h-4 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </span>
                </button>

                {isOpen && (
                  <div className="mt-3 pt-2 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                    <p>{faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Help CTA */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-slate-100 border border-slate-200">
          <div>
            <h2 className="text-base font-bold text-[#102539]">Have a question not listed here?</h2>
            <p className="text-xs text-slate-600">Our dispatch team is happy to assist with special package requirements or custom routes.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/support" className="button">
              Contact Dispatch
            </Link>
            <DispatchContact className="text-xs font-bold text-[#102539] hover:underline" />
          </div>
        </div>
      </div>
    </section>
  );
}
