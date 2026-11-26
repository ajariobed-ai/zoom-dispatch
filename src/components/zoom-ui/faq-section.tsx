"use client";

import { DispatchContact } from "@/components/dispatch-contact";

import { useState } from "react";
import Link from "next/link";

interface FaqItem {
  question: string;
  answer: React.ReactNode;
  tag?: string;
}

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  const faqs: FaqItem[] = [
    {
      question: "Why do I need to provide a landmark for Benin City pickups and deliveries?",
      answer:
        "Streets in Benin City often have discontinuous numbering or unmapped closes. Providing a recognizable landmark (such as a popular church, bank branch, market junction, filling station, or school gate) ensures our rider reaches the recipient quickly without wandering or making repeated confusion calls.",
      tag: "Dispatch Standard",
    },
    {
      question: "How do Instagram and online vendors arrange recurring pickups?",
      answer:
        "Online sellers can register through our Vendor Sign-up page (/vendors/signup). Once registered, your business details are retained, allowing you to schedule batch collections from your workshop, shop, or home and receive tracking codes for each buyer.",
      tag: "Vendor Operations",
    },
    {
      question: "What is the policy for fragile, perishable, or valuable parcels?",
      answer:
        "Call dispatch before booking. Tell us what you are sending so the team can confirm whether it can be carried and how to prepare it.",
      tag: "Ask dispatch",
    },
    {
      question: "Is Pay-on-Delivery (POD) or cash collection supported?",
      answer:
        <>To confirm the available payment options before booking, contact dispatch. <DispatchContact /></>,
      tag: "Ask dispatch",
    },
    {
      question: "Can I change the drop-off address or cancel an active delivery?",
      answer:
        "Call dispatch as soon as possible with your order code. The team can check what changes are available for your delivery.",
      tag: "Ask dispatch",
    },
    {
      question: "How do I request a custom delivery quote or report a complaint?",
      answer:
        <>To ask for a quote or report an issue, contact dispatch. <DispatchContact /> Have your order code ready if the enquiry is about a delivery.</>,
      tag: "Customer Support",
    },
  ];

  return (
    <section id="faq" className="py-12 sm:py-16 bg-[#f6f8fa]" aria-labelledby="faq-heading">
      <div className="zoom-wrap">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#102539] mb-1.5 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#102539]" />
            Frequently Asked Questions
          </p>
          <h2 id="faq-heading" className="text-2xl sm:text-3xl font-extrabold text-[#102539] tracking-tight">
            Common questions about Zoom Dispatch
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-2">
            Everything you need to know about preparing parcels, vendor schedules, landmarks, and delivery milestones.
          </p>
        </div>

        <div className="zh-callout mb-6">
          <span className="font-bold uppercase tracking-wider text-[11px] block text-amber-900 mb-0.5">
            Confirm delivery details with dispatch
          </span>
          <p className="text-xs text-amber-950">
            For parcel restrictions, payment options, or changes to a delivery, contact dispatch. <DispatchContact />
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
                    {faq.tag && (
                      <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full mt-1.5 inline-block">
                        {faq.tag}
                      </span>
                    )}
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
            <h4 className="text-sm font-bold text-[#102539]">Have a question not listed here?</h4>
            <p className="text-xs text-slate-600">Our dispatch team is happy to assist with special package requirements or custom routes.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/enquire" className="zh-btn zh-btn-primary text-xs py-2 px-4">
              Contact Dispatch
            </Link>
            <DispatchContact className="text-xs font-bold text-[#102539] hover:underline" />
          </div>
        </div>
      </div>
    </section>
  );
}
