import type { Metadata } from "next";
import { requireOwner } from "@/lib/auth";
import { addressSummary } from "@/lib/dispatch";
import { getOwnerVendorPickupReviews } from "@/lib/vendor-pickups";
import { OwnerShell, OwnerDate } from "../owner-shell";
import { reviewVendorPickupRun, reviewVendorSchedule } from "./actions";

export const metadata: Metadata = { title: "Vendor pickup requests", robots: { index: false, follow: false } };

const weekdays = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const dateLabel = new Intl.DateTimeFormat("en-NG", { timeZone: "Africa/Lagos", dateStyle: "full" });

export default async function OwnerVendorPickupsPage() {
  await requireOwner();
  const { schedules,runs } = await getOwnerVendorPickupReviews();
  return <OwnerShell active="/owner/vendor-pickups">
    <div className="owner-heading"><h1>Vendor pickup requests</h1></div>
    <section className="owner-card owner-list" aria-labelledby="vendor-schedule-requests-heading">
      <h2 id="vendor-schedule-requests-heading">Recurring schedule requests</h2>
      {!schedules.length && <p>No schedule requests are waiting for review.</p>}
      {schedules.map(schedule => <article key={schedule.id} className="owner-list border-t border-slate-200 pt-3">
        <div className="owner-row"><strong>{schedule.business_name}</strong><OwnerDate value={schedule.created_at} /></div>
        <span className="owner-status" data-status={schedule.status}>{schedule.status === "active" ? "Approved" : schedule.status === "pending" ? "Awaiting review" : "Declined"}</span>
        <p>{schedule.weekday_numbers.map(day => weekdays[day-1]).join(", ")} · {schedule.pickup_window_start.slice(0,5)}–{schedule.pickup_window_end.slice(0,5)} WAT</p>
        <p className="whitespace-pre-line">{addressSummary(schedule.pickup_address)}</p>
        {schedule.status === "pending" && <div className="owner-actions">
          <form action={reviewVendorSchedule.bind(null,schedule.id,"approve")}><button className="button" type="submit">Approve schedule</button></form>
          <form action={reviewVendorSchedule.bind(null,schedule.id,"decline")}><button className="button button-secondary" type="submit">Decline</button></form>
        </div>}
      </article>)}
    </section>
    <section className="owner-card owner-list mt-4" aria-labelledby="vendor-run-requests-heading">
      <h2 id="vendor-run-requests-heading">Pickup run requests</h2>
      {!runs.length && <p>No pickup runs are waiting for confirmation.</p>}
      {runs.map(run => <article key={run.id} className="owner-list border-t border-slate-200 pt-3">
        <div className="owner-row"><strong>{run.business_name}</strong><span>{dateLabel.format(new Date(`${run.scheduled_for}T12:00:00Z`))}</span></div>
        <span className="owner-status" data-status={run.status}>{run.status === "pending" ? "Awaiting review" : run.status === "confirmed" ? "Confirmed" : run.status === "declined" ? "Declined" : "Cancelled"}</span>
        <p>{run.pickup_window_start.slice(0,5)}–{run.pickup_window_end.slice(0,5)} WAT · Expected deliveries: {run.expected_deliveries}</p>
        <p>Deliveries added: {run.delivery_count ?? 0}</p>
        <p className="whitespace-pre-line">{addressSummary(run.pickup_address)}</p>
        {run.status === "pending" && <div className="owner-actions">
          <form action={reviewVendorPickupRun.bind(null,run.id,"confirm")}><button className="button" type="submit">Confirm run</button></form>
          <form action={reviewVendorPickupRun.bind(null,run.id,"decline")}><button className="button button-secondary" type="submit">Decline run</button></form>
        </div>}
      </article>)}
    </section>
  </OwnerShell>;
}
