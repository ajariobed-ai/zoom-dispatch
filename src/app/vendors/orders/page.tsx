import type { Metadata } from "next";
import Link from "next/link";
import { requireVendorAccount } from "@/lib/vendor-account";
import { getVendorDeliveries, vendorOrderPageSize } from "@/lib/vendor-deliveries";
import { VendorDeliveryList } from "../vendor-delivery-list";
import styles from "../account/vendor-dashboard.module.css";

export const metadata: Metadata = { title: "Vendor orders", robots: { index: false, follow: false } };

export default async function VendorOrders({ searchParams }: { searchParams: Promise<{ page?: string | string[] }> }) {
  const user = await requireVendorAccount();
  const { page: rawPage } = await searchParams;
  const page = typeof rawPage === "string" && /^[1-9][0-9]{0,5}$/.test(rawPage) ? Number(rawPage) : 1;
  const deliveries = await getVendorDeliveries(user.id, page);
  const hasMore = deliveries.length > vendorOrderPageSize;

  return (
    <section className={`wrap ${styles.dashboard}`} aria-labelledby="vendor-orders-heading">
      <div className={styles.panel}>
        <div className={styles.panelHeading}>
          <h1 id="vendor-orders-heading">Orders</h1>
          <Link className="button" href="/send">Request pickup</Link>
        </div>
        <VendorDeliveryList deliveries={deliveries.slice(0, vendorOrderPageSize)}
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
