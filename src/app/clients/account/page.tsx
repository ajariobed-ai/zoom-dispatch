import type { Metadata } from "next";
import Link from "next/link";
import { requireClientAccount } from "@/lib/auth";
import { getDeliveryDashboard } from "@/lib/account-deliveries";
import { AccountAvatar } from "@/components/delivery-dashboard/account-avatar";
import { DeliveryList, DeliveryMetrics } from "@/components/delivery-dashboard/delivery-list";
import { RefreshActiveDeliveries } from "@/components/delivery-dashboard/refresh-active-deliveries";
import styles from "@/components/delivery-dashboard/dashboard.module.css";

export const metadata: Metadata = { title: "Client dashboard", robots: { index: false, follow: false } };

export default async function ClientAccountPage() {
  const user = await requireClientAccount();
  const dashboard = await getDeliveryDashboard(user.id, "client");

  return (
    <section className={`wrap ${styles.dashboard}`} aria-labelledby="client-account-heading">
      <RefreshActiveDeliveries active={dashboard.active > 0} />
      <header className={styles.summary}>
        <div className={styles.summaryTop}>
          <div>
            <h1 id="client-account-heading">Client dashboard</h1>
            <p className={styles.greeting}>Hello, {user.name}</p>
            <p className={styles.email}>{user.email}</p>
          </div>
          <AccountAvatar name={user.name} photo={user.image} fallback="C" />
          <Link className={`button ${styles.request}`} href="/send">Request pickup</Link>
        </div>
      </header>

      <DeliveryMetrics dashboard={dashboard} />

      <section className={styles.panel} aria-labelledby="client-recent-heading">
        <div className={styles.panelHeading}>
          <h2 id="client-recent-heading">Recent deliveries</h2>
          <Link href="/deliveries">View all orders</Link>
        </div>
        <DeliveryList deliveries={dashboard.recent} path="/deliveries" />
      </section>
    </section>
  );
}
