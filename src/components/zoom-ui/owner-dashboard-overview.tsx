import Link from "next/link";
import type { OwnerOverviewCounts } from "@/lib/owner-data";
import "./owner-overview.css";

export interface OwnerDashboardOverviewProps {
  stats: OwnerOverviewCounts;
  ownerEmail: string;
  children?: React.ReactNode;
}

export function OwnerDashboardOverview({ stats, ownerEmail, children }: OwnerDashboardOverviewProps) {
  const cards = [
    {
      title: "Customers",
      href: "/owner/customers",
      count: stats.customerCount,
      detail: "Registered client accounts",
    },
    {
      title: "Vendors",
      href: "/owner/vendors",
      count: stats.vendorCount,
      detail: `${stats.newVendorCount} applications awaiting review`,
    },
    {
      title: "Vendor pickups",
      href: "/owner/vendor-pickups",
      count: stats.activePickupScheduleCount,
      detail: `${stats.pendingPickupScheduleCount} schedules · ${stats.pendingPickupRunCount} runs awaiting a decision`,
    },
    {
      title: "Orders",
      href: "/owner/orders",
      count: stats.needsRiderCount + stats.inProgressOrderCount + stats.deliveredOrderCount + stats.failedOrderCount,
      detail: `${stats.needsRiderCount} need riders · ${stats.inProgressOrderCount} in progress · ${stats.deliveredOrderCount} delivered · ${stats.failedOrderCount} failed`,
    },
    {
      title: "Riders",
      href: "/owner/riders",
      count: stats.availableRiderCount,
      detail: `${stats.busyRiderCount} on a job or offer · ${stats.offlineRiderCount} offline`,
    },
    {
      title: "Complaints",
      href: "/owner/complaints",
      count: stats.openComplaintCount,
      detail: `${stats.complaintCount} total · ${stats.openComplaintCount} open`,
    },
  ];

  return (
    <div className="zoom-owner">
      <div className="zoom-owner-wrap pt-6 sm:pt-8">
        <section className="zo-header-card" aria-labelledby="owner-header-title">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#d7f36a]/20 text-[#e5faa0] text-xs font-bold border border-[#d7f36a]/35">
                  <span className="w-2 h-2 rounded-full bg-[#d7f36a]" />
                  Ring Road Dispatch Desk
                </span>
                <span className="text-xs text-slate-300 font-mono">Owner workspace</span>
              </div>
              <h1 id="owner-header-title" className="text-2xl sm:text-3xl font-black tracking-tight text-white mb-1">
                Owner Workspace
              </h1>
              <p className="text-xs sm:text-sm text-slate-300">
                Signed in as <strong className="text-white font-semibold">{ownerEmail}</strong>. Review activity across customers, vendors, pickups, orders, riders, and complaints.
              </p>
            </div>
            <Link className="button" href="/owner/orders/new">Create order</Link>
          </div>
        </section>

        <section aria-label="Owner section insights" className="zo-grid">
          {cards.map((card) => (
            <Link className="zo-card zo-insight-card" key={card.title} href={card.href}>
              <div className="flex items-start justify-between gap-4">
                <h2 className="text-base font-bold text-[#102539]">{card.title}</h2>
                <span className="zo-count zo-insight-count">{card.count}</span>
              </div>
              <p className="text-sm leading-relaxed text-slate-600">{card.detail}</p>
              <span className="zo-insight-link" aria-hidden="true">View {card.title.toLowerCase()} <span>→</span></span>
            </Link>
          ))}
        </section>

        {children}

        <section className="zo-actions-box" aria-labelledby="dispatch-operations-title">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <h2 id="dispatch-operations-title" className="text-base font-bold text-[#102539]">Dispatch Operations</h2>
              <p className="text-xs text-slate-600 mt-0.5">Address and status guidance for the Ring Road dispatch team.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link href="/vendors/signup" target="_blank" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 text-xs font-semibold hover:bg-slate-200 border border-slate-300">
                <span>Vendor Form (Public)</span>
              </Link>
              <Link href="/track" target="_blank" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 text-xs font-semibold hover:bg-slate-200 border border-slate-300">
                <span>Tracking information</span>
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 text-xs">
            <div className="bg-[#f8fafc] p-3 rounded-lg border border-slate-200">
              <span className="font-bold text-[#102539] block mb-1">📍 Landmark Enforcement</span>
              <p className="text-slate-600">Ensure every owner-entered order has a recognized landmark for both pickup and drop-off before dispatching riders.</p>
            </div>
            <div className="bg-[#f8fafc] p-3 rounded-lg border border-slate-200">
              <span className="font-bold text-[#102539] block mb-1">⏱️ Manual Milestone Updates</span>
              <p className="text-slate-600">Update orders in sequence from receipt to rider assignment, pickup, and delivery.</p>
            </div>
            <div className="bg-[#f8fafc] p-3 rounded-lg border border-slate-200">
              <span className="font-bold text-[#102539] block mb-1">🔒 Private Complaint Photos</span>
              <p className="text-slate-600">Review customer reports and their private photos in Complaints.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
