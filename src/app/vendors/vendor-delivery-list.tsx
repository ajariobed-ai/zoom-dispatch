import Link from "next/link";
import { DispatchContact } from "@/components/dispatch-contact";
import { statusLabels } from "@/lib/dispatch";
import type { VendorDelivery } from "@/lib/vendor-deliveries";
import styles from "./account/vendor-dashboard.module.css";

export function VendorDeliveryStatus({ status }: { status: VendorDelivery["status"] }) {
  const label = status === "pending" ? "Pickup pending" : status === "declined" ? "Declined" : statusLabels[status];
  return <span className={styles.badge} data-status={status}>{label}</span>;
}

export function VendorDeliverySupport({ orderCode }: { orderCode: string | null }) {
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

export function VendorDeliveryList({ deliveries, emptyMessage }: { deliveries: VendorDelivery[]; emptyMessage?: string }) {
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
      {deliveries.map(({ id, order_code: code, dropoff_area: area, status }) => {
        const details = (
          <>
            <span className={styles.deliveryCode}>{code ?? "Pickup request"}</span>
            <span className={styles.deliveryArea}>{area ? `Drop-off: ${area}` : "Drop-off area unavailable"}</span>
            <VendorDeliveryStatus status={status} />
          </>
        );

        return (
          <li key={id} className={styles.deliveryRow}>
            {code ? (
              <Link className={styles.deliveryDetails} href={`/vendors/orders/${encodeURIComponent(code)}`}>
                {details}
              </Link>
            ) : (
              <div className={styles.deliveryDetails}>{details}</div>
            )}
            <VendorDeliverySupport orderCode={code} />
          </li>
        );
      })}
    </ul>
  );
}
