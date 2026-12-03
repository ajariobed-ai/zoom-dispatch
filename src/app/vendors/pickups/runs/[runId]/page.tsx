import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { statusLabels } from "@/lib/dispatch";
import { getVendorApplication, requireVendorAccount } from "@/lib/vendor-account";
import { getVendorPickupRun, getVendorPickupRunDeliveries } from "@/lib/vendor-pickups";
import { DeliveryStatus } from "@/components/delivery-dashboard/delivery-list";
import styles from "@/components/delivery-dashboard/dashboard.module.css";

export const metadata: Metadata = { title: "Pickup run", robots: { index: false, follow: false } };

const dateLabel = new Intl.DateTimeFormat("en-NG", { timeZone: "Africa/Lagos", dateStyle: "full" });
const runLabel = (status: string) => status === "pending" ? "Awaiting dispatch confirmation"
  : status === "confirmed" ? "Confirmed"
    : status === "declined" ? "Declined"
      : "Cancelled";

export default async function VendorPickupRunPage({ params }: { params: Promise<{ runId: string }> }) {
  const user = await requireVendorAccount();
  if ((await getVendorApplication(user.id))?.status !== "approved") notFound();
  const runId = (await params).runId;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(runId)) notFound();
  const run = await getVendorPickupRun(user.id,runId);
  if (!run) notFound();
  const deliveries = await getVendorPickupRunDeliveries(user.id,run.id);
  return <section className={`wrap ${styles.dashboard}`} aria-labelledby="vendor-run-heading">
    <div className={styles.panel}>
      <Link className={styles.panelLink} href="/vendors/pickups">Back to vendor pickups</Link>
      <div className={styles.panelHeading}>
        <div><h1 id="vendor-run-heading">Pickup run</h1>
          <p>{dateLabel.format(new Date(`${run.scheduled_for}T12:00:00Z`))} · {run.pickup_window_start.slice(0,5)}–{run.pickup_window_end.slice(0,5)} WAT</p>
        </div>
        <span className={styles.badge} data-status={run.status}>{runLabel(run.status)}</span>
      </div>
      <p className="mt-3">Expected deliveries: {run.expected_deliveries}</p>
      {run.status === "confirmed" && <Link className="button mt-4" href={`/send?pickupRun=${run.id}`}>Add a delivery</Link>}
    </div>
    <section className={styles.panel} aria-labelledby="run-deliveries-heading">
      <div className={styles.panelHeading}><h2 id="run-deliveries-heading">Deliveries in this run</h2><span>{deliveries.length} added</span></div>
      {deliveries.length === 0 ? <p className="mt-3">{run.status === "confirmed" ? "No deliveries have been added yet." : "Deliveries can be added after dispatch confirms this run."}</p> : (
        <ul className={styles.deliveryList}>
          {deliveries.map(delivery => <li key={delivery.id} className="grid gap-1 border-t border-slate-200 py-3 sm:grid-cols-[1fr_auto] sm:items-center">
            <div>
              <Link className="text-link font-bold" href={`/vendors/orders/${encodeURIComponent(delivery.order_code)}`}>{delivery.order_code}</Link>
              <p>{delivery.recipient} · {delivery.parcel}</p>
              <p className="text-sm text-slate-600">Drop-off: {delivery.dropoff_area}</p>
            </div>
            <DeliveryStatus status={delivery.status} />
          </li>)}
        </ul>
      )}
    </section>
  </section>;
}
