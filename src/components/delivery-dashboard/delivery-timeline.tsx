import Link from "next/link";
import { statusLabels } from "@/lib/dispatch";
import type { DeliveryHistory } from "@/lib/account-deliveries";
import { DeliveryStatus, DeliverySupport, TestPaymentNotice, type DeliveryListPath } from "./delivery-list";
import styles from "./dashboard.module.css";
import { DeliveryProofView } from "@/components/delivery-proof-view";
import { PickupProofView } from "@/components/pickup-proof-view";
import { RefreshActiveDeliveries } from "./refresh-active-deliveries";

const recordedDate = new Intl.DateTimeFormat("en-NG", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos",
});

export function DeliveryTimeline({ delivery, path, autoRefresh = false }: { delivery: DeliveryHistory; path: DeliveryListPath; autoRefresh?: boolean }) {
  return (
    <section className={`wrap ${styles.dashboard}`} aria-labelledby="delivery-timeline-heading">
      <RefreshActiveDeliveries active={autoRefresh && delivery.status !== "delivered" && delivery.status !== "failed"} />
      <div className={styles.panel}>
        <Link className={styles.panelLink} href={path}>Back to orders</Link>
        <h1 id="delivery-timeline-heading">Delivery timeline</h1>
        <p className={styles.deliveryCode}>{delivery.order_code}</p>
        <p>Drop-off: {delivery.dropoff_area || "Area unavailable"}</p>
        <DeliveryStatus status={delivery.status} testPaid={delivery.test_paid} dispatchReady={delivery.dispatch_ready} />
        {delivery.test_paid && <TestPaymentNotice />}
        <DeliveryProofView orderCode={delivery.order_code} proof={delivery.proof} showPhoto={false} />
        <PickupProofView orderCode={delivery.order_code} proof={delivery.pickup_proof} />
        <section className={styles.timeline} aria-labelledby="delivery-history-heading">
          <h2 id="delivery-history-heading">Recorded stages</h2>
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
        <DeliverySupport orderCode={delivery.order_code} />
      </div>
    </section>
  );
}
