import type { Metadata } from "next";
import Link from "next/link";
import { requireVendorAccount } from "@/lib/vendor-account";
import { deliveryPageSize, getVendorDeliveries, readDeliveryPage } from "@/lib/account-deliveries";
import { DeliveryList } from "@/components/delivery-dashboard/delivery-list";
import { naira } from "@/lib/delivery-prices";
import styles from "@/components/delivery-dashboard/dashboard.module.css";
import { RefreshActiveDeliveries } from "@/components/delivery-dashboard/refresh-active-deliveries";

export const metadata: Metadata = { title: "Vendor orders", robots: { index: false, follow: false } };

export default async function VendorOrders({ searchParams }: { searchParams: Promise<{ page?: string | string[] }> }) {
  const user = await requireVendorAccount();
  const { page: rawPage } = await searchParams;
  const page = readDeliveryPage(rawPage);
  const deliveries = await getVendorDeliveries(user.id, page);
  const hasMore = deliveries.length > deliveryPageSize;

  return (
    <section className={`wrap ${styles.dashboard}`} aria-labelledby="vendor-orders-heading">
      <RefreshActiveDeliveries active={deliveries.slice(0, deliveryPageSize).some(delivery => delivery.status !== "delivered" && delivery.status !== "failed" && delivery.status !== "declined")} />
      <div className={styles.panel}>
        <div className={styles.panelHeading}>
          <h1 id="vendor-orders-heading">Orders</h1>
          <div className="flex flex-wrap gap-2">
            <Link className="button button-secondary" href="/vendors/pickups">Review pickup runs</Link>
            <Link className="button" href="/send">Request pickup</Link>
          </div>
        </div>
        <DeliveryList deliveries={deliveries.slice(0, deliveryPageSize)} path="/vendors/orders"
          renderDetails={delivery => delivery.fixed_price !== null ? <p>Price: {naira(delivery.fixed_price)}</p> : null}
          emptyMessage={page > 1 ? "No deliveries on this page." : undefined} />
        {(page > 1 || hasMore) && (
          <nav className={styles.pagination} aria-label="Order pages">
            {page > 1 && <Link href={`/vendors/orders?page=${page - 1}`}>Previous</Link>}
            <span>Page {page}</span>
            {hasMore && <Link href={`/vendors/orders?page=${page + 1}`}>Next</Link>}
          </nav>
        )}
      </div>
    </section>
  );
}
