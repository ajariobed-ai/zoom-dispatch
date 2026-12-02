import Link from "next/link";
import { DispatchContact } from "@/components/dispatch-contact";
import { statusLabels } from "@/lib/dispatch";
import type { ReactNode } from "react";
import type { AccountDelivery } from "@/lib/account-deliveries";
import styles from "./dashboard.module.css";

export type DeliveryListPath = "/deliveries" | "/vendors/orders";

export function DeliveryMetrics({ dashboard }: { dashboard: { active: number; delivered: number; issues: number } }) {
  return (
    <dl className={styles.metrics} aria-label="Delivery summary">
      <div><dt>Active deliveries</dt><dd>{dashboard.active}</dd></div>
      <div><dt>Delivered</dt><dd>{dashboard.delivered}</dd></div>
      <div><dt>Issues</dt><dd>{dashboard.issues}</dd></div>
    </dl>
  );
}

export function DeliveryStatus({ status, testPaid, dispatchReady }: {
  status: AccountDelivery["status"];
  testPaid?: boolean;
  dispatchReady?: boolean;
}) {
  const label = status === "order_received" && testPaid && process.env.VERCEL_ENV === "production" ? "Test only · not dispatched"
    : status === "order_received" && testPaid ? "Pending dispatch"
    : status === "order_received" && dispatchReady ? "Ready for dispatch"
    : status === "pending" ? "Pickup pending" : status === "declined" ? "Declined" : statusLabels[status];
  return <span className={styles.badge} data-status={status}>{label}</span>;
}

export function TestPaymentNotice() {
  return <p className={styles.testPaymentNote}>
    Paystack test payment confirmed · No real money collected.
  </p>;
}

export function DeliverySupport({ orderCode }: { orderCode: string | null }) {
  return (
    <div className={styles.deliverySupport}>
      {orderCode && (
        <Link href={{ pathname: "/support", query: { orderCode } }}>Report a problem</Link>
      )}
      <DispatchContact compact className={styles.contactLink} />
      {!orderCode && <p className={styles.noCode}>The report form requires an order code.</p>}
    </div>
  );
}

export function DeliveryList<T extends AccountDelivery>({ deliveries, emptyMessage, path, renderDetails }: {
  deliveries: T[];
  emptyMessage?: string;
  path: DeliveryListPath;
  renderDetails?: (delivery: T) => ReactNode;
}) {
  if (deliveries.length === 0) {
    return (
      <div className={styles.empty}>
        <p>{emptyMessage ?? "No deliveries yet. Request your first pickup."}</p>
        {!emptyMessage && <Link href="/send" className="button">Request pickup</Link>}
      </div>
    );
  }

  return (
    <ul className={styles.deliveryList}>
      {deliveries.map((delivery) => {
        const { id, order_code: code, dropoff_area: area, status, dispatch_ready: dispatchReady } = delivery;
        const details = (
          <>
            <span className={styles.deliveryCode}>{code ?? "Pickup request"}</span>
            <span className={styles.deliveryArea}>{area ? `Drop-off: ${area}` : "Drop-off area unavailable"}</span>
            <DeliveryStatus status={status} testPaid={delivery.test_paid} dispatchReady={dispatchReady} />
          </>
        );

        return (
          <li key={id} className={styles.deliveryRow}>
            {code ? (
              <Link className={styles.deliveryDetails} href={`${path}/${encodeURIComponent(code)}`}>
                {details}
              </Link>
            ) : (
              <div className={styles.deliveryDetails}>{details}</div>
            )}
            {delivery.test_paid && <TestPaymentNotice />}
            <DeliverySupport orderCode={code} />
            {renderDetails && <div className={styles.deliveryMetadata}>{renderDetails(delivery)}</div>}
          </li>
        );
      })}
    </ul>
  );
}
