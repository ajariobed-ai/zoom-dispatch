"use client";

import Link from "next/link";
import { useRef, type FormEvent } from "react";
import { statusLabels, type OrderStatus } from "@/lib/dispatch";
import type { TrackingViewProps } from "@/lib/tracking";
import "./tracking.css";

const trackingDate = new Intl.DateTimeFormat("en-NG", {
  timeZone: "Africa/Lagos", dateStyle: "medium", timeStyle: "short",
});

const stageDescriptions: Record<OrderStatus, string> = {
  order_received: "Dispatch has recorded the order.",
  rider_assigned: "Dispatch has assigned a rider to the order.",
  picked_up: "The rider has collected the parcel.",
  on_the_way: "The parcel is on its way to the drop-off.",
  delivered: "Dispatch has marked the parcel delivered.",
  failed: "The delivery could not be completed.",
};

export function TrackingView({ code, state, onCodeChange, onSubmit }: TrackingViewProps) {
  const isLoading = state.status === "loading";
  const isFound = state.status === "found";
  const isUnknown = state.status === "unknown";
  const isError = state.status === "error";
  const input = useRef<HTMLInputElement>(null);

  function clearCode() {
    onCodeChange("");
    input.current?.focus();
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLoading) return;
    onSubmit();
  };

  return (
    <div className="zoom-track">
      {/* Search Input Card */}
      <section className="zt-card" aria-labelledby="track-input-heading">
        <h2 id="track-input-heading" className="text-lg font-bold text-[#102539] mb-1">
          Look up an order
        </h2>
        <p className="text-xs text-slate-600 mb-4">
          Enter the order code from Zoom Dispatch to see the latest recorded stage.
        </p>

        <form method="post" onSubmit={handleSubmit} aria-busy={isLoading}>
          <div className="mb-3">
            <label htmlFor="tracking-code" className="zt-label">
              Order code
            </label>
            <div className="zt-input-wrapper">
              <input
                id="tracking-code"
                ref={input}
                name="code"
                type="text"
                className="zt-input"
                placeholder="e.g. ZD-4A2B8C0D1E..."
                value={code}
                disabled={isLoading}
                autoCapitalize="characters"
                autoComplete="off"
                spellCheck={false}
                maxLength={64}
                required
                aria-describedby="tracking-code-hint"
                onChange={(e) => onCodeChange(e.target.value)}
              />
              {code && !isLoading && (
                <button
                  type="button"
                  onClick={clearCode}
                  className="absolute right-3 p-1.5 text-slate-400 hover:text-slate-700 text-sm rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3b83de]"
                  aria-label="Clear order code"
                >
                  ✕
                </button>
              )}
            </div>
            <p id="tracking-code-hint" className="text-[11px] text-slate-500 mt-1.5">
              Enter the full order code, starting with <strong>ZD-</strong>.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="submit"
              disabled={isLoading || !code.trim()}
              className="zt-btn zt-btn-primary w-full sm:w-auto"
            >
              {isLoading ? (
                <>
                  <svg className="w-4 h-4 animate-spin text-[#102539]" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  <span>Checking dispatch…</span>
                </>
              ) : (
                <>
                  <span>Track order</span>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </>
              )}
            </button>

            {isFound && (
              <button
                type="button"
                onClick={clearCode}
                className="zt-btn zt-btn-secondary text-xs"
              >
                Track another parcel
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Dynamic Status Display with Screen Reader Announcement */}
      <div aria-live="polite" aria-atomic="true">
        {/* STATE: LOADING */}
        {isLoading && (
          <section className="zt-card text-center py-8" aria-label="Loading order status">
            <div className="inline-flex items-center justify-center p-3 rounded-full bg-[#f4fce0] text-[#102539] mb-3">
              <svg className="w-6 h-6 animate-spin text-[#102539]" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
            </div>
            <h3 className="text-base font-bold text-[#102539] mb-1">
              Checking order status
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Looking up the stages recorded by dispatch.
            </p>
          </section>
        )}

        {/* STATE: FOUND */}
        {isFound && (
          <section className="zt-card" aria-label="Tracking result">
            {/* Order Code Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 mb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                  Order Code
                </span>
                <span className="zt-order-code mt-0.5">
                  {state.result.orderCode}
                </span>
              </div>

              {/* Status Badge */}
              <div className="self-start sm:self-auto">
                {state.result.currentStatus === "delivered" && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold text-xs">
                    <span className="w-2 h-2 rounded-full bg-emerald-600" />
                    Delivered (Completed)
                  </span>
                )}
                {state.result.currentStatus === "failed" && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-900 border border-rose-300 font-bold text-xs">
                    <span className="w-2 h-2 rounded-full bg-rose-600" />
                    Delivery failed
                  </span>
                )}
                {state.result.currentStatus !== "delivered" && state.result.currentStatus !== "failed" && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-900 border border-blue-300 font-bold text-xs">
                    <span className="w-2 h-2 rounded-full bg-blue-600" />
                    In progress
                  </span>
                )}
              </div>
            </div>

            {/* Current Stage Highlight Header */}
            <div className="mb-5 bg-[#f8fafc] p-3.5 rounded-xl border border-slate-200">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                Current Stage
              </span>
              <h3 className="text-xl font-extrabold text-[#102539] flex items-center gap-2">
                {statusLabels[state.result.currentStatus]}
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                {stageDescriptions[state.result.currentStatus]}
              </p>
              <p className="mt-2 text-sm text-slate-700">
                Last updated <time dateTime={state.result.lastUpdatedAt}>{trackingDate.format(new Date(state.result.lastUpdatedAt))} WAT</time>
              </p>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                <a href="tel:+2348038093392" className="text-link">Call dispatch</a>
                <Link href="/enquire" className="text-link">Report an issue</Link>
              </div>
            </div>

            {/* Terminal Outcome Specific Guidance */}
            {state.result.currentStatus === "delivered" && (
              <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                <div className="font-bold flex items-center gap-1.5 mb-0.5">
                  <span>✓</span> Delivery Complete
                </div>
                <p>
                  This parcel has reached its final destination. Thank you for dispatching with Zoom Dispatch.
                </p>
              </div>
            )}

            {state.result.currentStatus === "failed" && (
              <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900">
                <div className="font-bold flex items-center gap-1.5 mb-0.5">
                  <span>⚠️</span> Delivery Attempted / Action Required
                </div>
                <p className="mb-2">
                  Contact dispatch with your order code to ask what happened and what to do next.
                </p>
              </div>
            )}

            {/* Recorded Stages Timeline */}
            <div className="mt-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Recorded Stages ({state.result.reachedStages.length})
              </h4>

              <div className="zt-timeline" role="list">
                {state.result.reachedStages.map((stage) => {
                  const isCurrent = stage === state.result.currentStatus;
                  const isFailed = stage === "failed";

                  return (
                    <div
                      key={stage}
                      className="zt-timeline-step"
                      role="listitem"
                      aria-current={isCurrent ? "step" : undefined}
                    >
                      {/* Timeline Node Icon */}
                      <div
                        className={`zt-step-node ${
                          isFailed
                            ? "failed"
                            : isCurrent
                            ? "current"
                            : "completed"
                        }`}
                        aria-hidden="true"
                      >
                        {isFailed ? "✕" : isCurrent ? "●" : "✓"}
                      </div>

                      {/* Step Details */}
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-sm font-bold ${
                              isCurrent
                                ? "text-[#102539]"
                                : "text-slate-700"
                            }`}
                          >
                            {statusLabels[stage]}
                          </span>

                          {isCurrent && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#d7f36a] text-[#102539]">
                              Current
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-slate-500 mt-0.5">
                          {stageDescriptions[stage]}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Privacy & Milestone Notice */}
            <div className="mt-6 pt-3 border-t border-slate-200 text-[11px] text-slate-500 flex items-center justify-between">
              <span>Public view shows verified delivery stages only.</span>
              <span className="font-mono text-[10px] text-slate-400">Ring Road Desk</span>
            </div>
          </section>
        )}

        {/* STATE: UNKNOWN */}
        {isUnknown && (
          <section className="zt-card bg-amber-50/70 border-amber-200" aria-label="Order not found notice">
            <div className="flex items-start gap-3">
              <span className="p-2 rounded-lg bg-amber-100 text-amber-900 shrink-0 text-base" aria-hidden="true">
                🔍
              </span>
              <div className="min-w-0">
                <h3 className="text-base font-bold text-amber-950 mb-1">
                  Order code not found
                </h3>
                <p className="text-xs text-amber-900 leading-relaxed mb-3">
                  We couldn’t find an order matching <code className="break-all font-mono font-bold bg-amber-100 px-1 py-0.5 rounded text-amber-950">{code || "that code"}</code>. Check the full code from Zoom Dispatch and try again.
                </p>

                <div className="text-xs text-amber-900 space-y-1 mb-4">
                  <div className="flex items-center gap-1.5">
                    <span>•</span>
                    <span>Check for missing letters or typos.</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-amber-200/80 text-xs">
                  <button
                    type="button"
                    onClick={() => input.current?.focus()}
                    className="font-bold text-amber-950 underline hover:no-underline"
                  >
                    Re-enter code
                  </button>
                  <span className="text-amber-400">·</span>
                  <a href="tel:+2348038093392" className="font-bold text-amber-950 underline hover:no-underline">
                    Call Dispatch (0803 809 3392)
                  </a>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* STATE: ERROR */}
        {isError && (
          <section className="zt-card bg-rose-50 border-rose-200" aria-label="Tracking error notice">
            <div className="flex items-start gap-3">
              <span className="p-2 rounded-lg bg-rose-100 text-rose-900 shrink-0 text-base" aria-hidden="true">
                ⚠️
              </span>
              <div className="flex-1">
                <h3 className="text-base font-bold text-rose-950 mb-1">
                  Unable to complete lookup
                </h3>
                <p className="text-xs text-rose-900 mb-3 leading-relaxed">
                  {state.message}
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onSubmit()}
                    className="px-3.5 py-1.5 rounded-lg bg-rose-900 text-white font-bold text-xs hover:bg-rose-950 transition-colors"
                  >
                    Try again
                  </button>
                  <Link href="/enquire" className="text-xs font-bold text-rose-950 underline hover:no-underline">
                    Contact dispatch enquiry
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* STATE: IDLE HELPER CARD */}
        {state.status === "idle" && (
          <section className="zt-card bg-slate-50 border-slate-200" aria-label="Tracking guidance">
            <h3 className="text-sm font-bold text-[#102539] mb-2 flex items-center gap-1.5">
              <span>💡</span> About Zoom Dispatch Order Codes
            </h3>
            <p className="text-xs text-slate-600 mb-3 leading-relaxed">
              Use the code for your parcel to see the delivery stages recorded by Zoom Dispatch.
            </p>
            <div className="space-y-1.5 text-xs text-slate-600">
              <div className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#102539] mt-1.5 shrink-0" />
                <span>Follow verified milestone updates from pickup to doorstep.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#102539] mt-1.5 shrink-0" />
                <span>Call dispatch if you need help with an update.</span>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Support & Contact Footer Strip */}
      <div className="p-4 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div>
          <span className="font-bold text-[#102539] block">
            Have a question or problem with a delivery?
          </span>
          <span className="text-slate-600 text-[11px]">
            Our Ring Road desk handles inquiries, address adjustments, and delivery reports.
          </span>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Link href="/enquire" className="font-bold text-[#174b78] underline hover:no-underline">
            Enquire / Report issue
          </Link>
          <span className="text-slate-300">·</span>
          <a href="tel:+2348038093392" className="font-bold text-[#102539] hover:underline">
            0803 809 3392
          </a>
        </div>
      </div>
    </div>
  );
}
