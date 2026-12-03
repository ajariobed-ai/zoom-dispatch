import type { Metadata } from "next";
import Link from "next/link";
import { addressSummary } from "@/lib/dispatch";
import { getVendorApplication, requireVendorAccount } from "@/lib/vendor-account";
import { getVendorPickupRuns, getVendorPickupSchedules } from "@/lib/vendor-pickups";
import { DeliveryStatus } from "@/components/delivery-dashboard/delivery-list";
import { ScheduleCancelButton } from "./schedule-cancel-button";
import styles from "@/components/delivery-dashboard/dashboard.module.css";

export const metadata: Metadata = { title: "Vendor pickups", robots: { index: false, follow: false } };

const weekdayNames = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const dateLabel = new Intl.DateTimeFormat("en-NG", { timeZone: "Africa/Lagos", dateStyle: "medium" });

function windowLabel(start: string, end: string) { return `${start.slice(0,5)}–${end.slice(0,5)} WAT`; }

const statusLabel = (status: string) => status === "pending" ? "Awaiting dispatch review"
  : status === "active" ? "Schedule approved"
    : status === "confirmed" ? "Run confirmed"
      : status === "declined" ? "Declined"
        : "Cancelled";

export default async function VendorPickupsPage() {
  const user = await requireVendorAccount();
  const application = await getVendorApplication(user.id);
  if (application?.status !== "approved") {
    return <section className={`wrap ${styles.dashboard}`}>
      <div className={styles.panel}><h1>Vendor pickups</h1><p>Your vendor application must be approved before you can request recurring pickups.</p></div>
    </section>;
  }
  const [schedules,runs] = await Promise.all([
    getVendorPickupSchedules(user.id), getVendorPickupRuns(user.id),
  ]);

  return <section className={`wrap ${styles.dashboard}`} aria-labelledby="vendor-pickups-heading">
    <div className={styles.panel}>
      <div className={styles.panelHeading}>
        <h1 id="vendor-pickups-heading">Vendor pickups</h1>
        <Link className="button" href="/send/batch">Request recurring schedule</Link>
      </div>
      <p>Request a weekly schedule once, then request each pickup run when you’re ready. Deliveries added to a run remain separate orders.</p>
    </div>

    <section className={styles.panel} aria-labelledby="pickup-schedules-heading">
      <h2 id="pickup-schedules-heading">Recurring schedules</h2>
      {schedules.length === 0 ? <p className="mt-3">No schedules yet. Request a weekly pickup schedule to get started.</p> : (
        <ul className={styles.deliveryList}>
          {schedules.map(schedule => <li key={schedule.id} className="grid gap-2 border-t border-slate-200 py-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong>{schedule.weekday_numbers.map(day => weekdayNames[day-1]).join(", ")}</strong>
              <span className={styles.badge} data-status={schedule.status}>{statusLabel(schedule.status)}</span>
            </div>
            <p>{windowLabel(schedule.pickup_window_start,schedule.pickup_window_end)}</p>
            <p className="whitespace-pre-line">{addressSummary(schedule.pickup_address)}</p>
            <div className="flex flex-wrap gap-2">
              {schedule.status === "active" && <Link className="button" href={`/vendors/pickups/runs/new?scheduleId=${schedule.id}`}>Request a pickup run</Link>}
              {schedule.status !== "cancelled" && <Link className="button button-secondary" href={`/send/batch?edit=${schedule.id}`}>Edit schedule</Link>}
              {schedule.status !== "cancelled" && schedule.status !== "declined" && <ScheduleCancelButton id={schedule.id} />}
            </div>
          </li>)}
        </ul>
      )}
    </section>

    <section className={styles.panel} aria-labelledby="pickup-runs-heading">
      <div className={styles.panelHeading}><h2 id="pickup-runs-heading">Pickup runs</h2><Link href="/vendors/orders">All deliveries</Link></div>
      {runs.length === 0 ? <p className="mt-3">No pickup runs requested yet.</p> : (
        <ul className={styles.deliveryList}>
          {runs.map(run => <li key={run.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 py-3">
            <Link className="text-link" href={`/vendors/pickups/runs/${run.id}`}>
              {dateLabel.format(new Date(`${run.scheduled_for}T12:00:00Z`))} · {windowLabel(run.pickup_window_start,run.pickup_window_end)}
            </Link>
            <span className={styles.badge} data-status={run.status}>{statusLabel(run.status)}</span>
          </li>)}
        </ul>
      )}
    </section>
  </section>;
}
