import Link from "next/link";
import "./owner-overview.css";

export interface OwnerOverviewStats {
  newVendorApplications: number;
  openOrders: number;
  openComplaints: number;
}

export interface OwnerDashboardOverviewProps {
  stats: OwnerOverviewStats;
  ownerEmail: string;
  children?: React.ReactNode;
}

export function OwnerDashboardOverview({ stats, ownerEmail, children }: OwnerDashboardOverviewProps) {
  return (
    <div className="zoom-owner">
      <div className="zoom-owner-wrap pt-6 sm:pt-8">
        {/* Header Banner */}
        <section className="zo-header-card" aria-labelledby="owner-header-title">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#d7f36a]/20 text-[#e5faa0] text-xs font-bold border border-[#d7f36a]/35">
                  <span className="w-2 h-2 rounded-full bg-[#d7f36a]" />
                  Ring Road Dispatch Desk
                </span>
                <span className="text-xs text-slate-300 font-mono">
                  Owner workspace
                </span>
              </div>

              <h1 id="owner-header-title" className="text-2xl sm:text-3xl font-black tracking-tight text-white mb-1">
                Owner Workspace
              </h1>
              <p className="text-xs sm:text-sm text-slate-300">
                Signed in as <strong className="text-white font-semibold">{ownerEmail}</strong>. Monitor pending vendor sign-ups, active rider runs, and delivery escalations across Benin City.
              </p>
            </div>

            <Link className="button" href="/owner/orders/new">Create order</Link>
          </div>
        </section>

        {children}

        {/* 3 Metric Cards Grid */}
        <section aria-label="Operational metrics overview" className="zo-grid">
          {/* 1. New Vendor Applications */}
          <article className="zo-card zo-card-vendor">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                  Vendor Pipeline
                </span>
                {stats.newVendorApplications === 0 ? (
                  <span className="zo-zero-badge">
                    <span>✓</span> All Caught Up
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                    Pending Review
                  </span>
                )}
              </div>

              <h2 className="text-base font-bold text-[#102539] mb-1">
                New Vendor Applications
              </h2>

              <div className="flex items-baseline gap-3 my-3">
                <span className="zo-count text-emerald-950">
                  {stats.newVendorApplications}
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  {stats.newVendorApplications === 1 ? "applicant" : "applicants"}
                </span>
              </div>

              {stats.newVendorApplications > 0 ? (
                <p className="text-xs text-slate-600 mb-4 leading-relaxed">
                  Applications waiting for an approval or rejection.
                </p>
              ) : (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 mb-4 text-xs text-slate-600">
                  <p className="font-semibold text-slate-700 mb-0.5">Zero pending vendor sign-ups</p>
                  <p>All merchant applications have been reviewed. Share the public registration link to onboard more vendors.</p>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 mt-2">
              <Link
                href="/owner/vendors"
                className="w-full inline-flex items-center justify-between p-2.5 rounded-lg bg-emerald-50 text-emerald-900 font-bold text-xs hover:bg-emerald-100 border border-emerald-200 transition-colors"
              >
                <span>Manage Vendor Applications</span>
                <svg className="w-4 h-4 text-emerald-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>
            </div>
          </article>

          {/* 2. Open Orders */}
          <article className="zo-card zo-card-order">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-800 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200">
                  Active Dispatch
                </span>
                {stats.openOrders === 0 ? (
                  <span className="zo-zero-badge">
                    <span>✓</span> Idle Queue
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                    In progress
                  </span>
                )}
              </div>

              <h2 className="text-base font-bold text-[#102539] mb-1">
                Open Orders
              </h2>

              <div className="flex items-baseline gap-3 my-3">
                <span className="zo-count text-blue-950">
                  {stats.openOrders}
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  {stats.openOrders === 1 ? "active parcel" : "active parcels"}
                </span>
              </div>

              {stats.openOrders > 0 ? (
                <p className="text-xs text-slate-600 mb-4 leading-relaxed">
                  Orders from initial receipt through delivery or closure.
                </p>
              ) : (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 mb-4 text-xs text-slate-600">
                  <p className="font-semibold text-slate-700 mb-0.5">No active dispatch orders</p>
                  <p>Orders will appear here as soon as they’re created.</p>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 mt-2">
              <Link
                href="/owner/orders"
                className="w-full inline-flex items-center justify-between p-2.5 rounded-lg bg-blue-50 text-blue-900 font-bold text-xs hover:bg-blue-100 border border-blue-200 transition-colors"
              >
                <span>View & Update Orders</span>
                <svg className="w-4 h-4 text-blue-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>
            </div>
          </article>

          {/* 3. Open Complaints */}
          <article className="zo-card zo-card-complaint">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-rose-800 bg-rose-50 px-2.5 py-1 rounded-md border border-rose-200">
                  Escalations
                </span>
                {stats.openComplaints === 0 ? (
                  <span className="zo-zero-badge bg-emerald-50 text-emerald-800 border-emerald-200">
                    <span>✓</span> Zero Issues
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
                    Needs Attention
                  </span>
                )}
              </div>

              <h2 className="text-base font-bold text-[#102539] mb-1">
                Open Complaints
              </h2>

              <div className="flex items-baseline gap-3 my-3">
                <span className="zo-count text-rose-950">
                  {stats.openComplaints}
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  {stats.openComplaints === 1 ? "complaint" : "complaints"}
                </span>
              </div>

              {stats.openComplaints > 0 ? (
                <p className="text-xs text-slate-600 mb-4 leading-relaxed">
                  Active customer escalations requiring rider check-ins or drop-off landmark clarifications.
                </p>
              ) : (
                <div className="bg-emerald-50/60 border border-emerald-200 rounded-lg p-3 mb-4 text-xs text-emerald-900">
                  <p className="font-semibold text-emerald-950 mb-0.5">Clean complaint slate</p>
                  <p>No active delivery disputes or unanswered complaints reported by customers or vendors.</p>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 mt-2">
              <Link
                href="/owner/complaints"
                className="w-full inline-flex items-center justify-between p-2.5 rounded-lg bg-rose-50 text-rose-900 font-bold text-xs hover:bg-rose-100 border border-rose-200 transition-colors"
              >
                <span>View complaints</span>
                <svg className="w-4 h-4 text-rose-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>
            </div>
          </article>
        </section>

        {/* Operational Guidelines & Quick Actions Box */}
        <section className="zo-actions-box">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <h2 className="text-base font-bold text-[#102539]">
                Dispatch Operations
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Address and status guidance for the Ring Road dispatch team.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/vendors/signup"
                target="_blank"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 text-xs font-semibold hover:bg-slate-200 border border-slate-300"
              >
                <span>Vendor Form (Public)</span>
                <svg className="w-3.5 h-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </Link>
              <Link
                href="/track"
                target="_blank"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 text-xs font-semibold hover:bg-slate-200 border border-slate-300"
              >
                <span>Tracking information</span>
                <svg className="w-3.5 h-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 text-xs">
            <div className="bg-[#f8fafc] p-3 rounded-lg border border-slate-200">
              <span className="font-bold text-[#102539] block mb-1">
                📍 Landmark Enforcement
              </span>
              <p className="text-slate-600">
                Ensure every owner-entered order has a recognized landmark for both pickup and drop-off before dispatching riders.
              </p>
            </div>
            <div className="bg-[#f8fafc] p-3 rounded-lg border border-slate-200">
              <span className="font-bold text-[#102539] block mb-1">
                ⏱️ Manual Milestone Updates
              </span>
              <p className="text-slate-600">
                Update orders in sequence from receipt to rider assignment, pickup, and delivery.
              </p>
            </div>
            <div className="bg-[#f8fafc] p-3 rounded-lg border border-slate-200">
              <span className="font-bold text-[#102539] block mb-1">
                🔒 Private Complaint Photos
              </span>
              <p className="text-slate-600">
                Review customer reports and their private photos in Complaints.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
