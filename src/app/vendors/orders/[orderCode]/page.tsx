import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { statusLabels } from "@/lib/dispatch";
import { parseOrderCode } from "@/lib/tracking";
import { requireVendorAccount } from "@/lib/vendor-account";
import { getVendorDeliveryTimeline } from "@/lib/vendor-deliveries";
import { VendorDeliveryStatus, VendorDeliverySupport } from "../../vendor-delivery-list";
import styles from "../../account/vendor-dashboard.module.css";

export const metadata: Metadata = { title: "Delivery timeline", robots: { index: false, follow: false } };

const recordedDate = new Intl.DateTimeFormat("en-NG", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos",
});

export default async function VendorOrderTimeline({ params }: { params: Promise<{ orderCode: string }> }) {
  const user = await requireVendorAccount();
  const code = parseOrderCode((await params).orderCode);
  if (!code) notFound();
  const delivery = await getVendorDeliveryTimeline(user.id, code);
  if (!delivery) notFound();

  return (
    <section className={`wrap ${styles.dashboard}`} aria-labelledby="vendor-timeline-heading">
      <div className={styles.panel}>
        <Link className={styles.panelLink} href="/vendors/orders">Back to orders</Link>
        <h1 id="vendor-timeline-heading">Delivery timeline</h1>
        <p className={styles.deliveryCode}>{delivery.order_code}</p>
        <p>Drop-off: {delivery.dropoff_area || "Area unavailable"}</p>
        <VendorDeliveryStatus status={delivery.status} />
        <section className={styles.timeline} aria-labelledby="vendor-history-heading">
          <h2 id="vendor-history-heading">Recorded stages</h2>
          {delivery.history.length ? (
            <ol>
              {delivery.history.map(({ id, status, recorded_at }, index) => (
                <li key={id} aria-current={index === delivery.history.length - 1 && status === delivery.status ? "step" : undefined}>
                  <strong>{statusLabels[status]}</strong>
                  <time dateTime={recorded_at}>{recordedDate.format(new Date(recorded_at))} WAT</time>
                </li>
              ))}
            </ol>
          ) : <p>No timeline entries have been recorded yet.</p>}
        </section>
        <VendorDeliverySupport orderCode={delivery.order_code} />
      </div>
    </section>
  );
}
