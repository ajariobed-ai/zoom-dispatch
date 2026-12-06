import type { Metadata } from "next";
import Link from "next/link";
import { getVendorApplication, requireVendorAccount } from "@/lib/vendor-account";
import { getDeliveryDashboard } from "@/lib/account-deliveries";
import { DeliveryList, DeliveryMetrics } from "@/components/delivery-dashboard/delivery-list";
import { AccountAvatar } from "@/components/delivery-dashboard/account-avatar";
import styles from "@/components/delivery-dashboard/dashboard.module.css";
import { RefreshActiveDeliveries } from "@/components/delivery-dashboard/refresh-active-deliveries";

export const metadata: Metadata = { title: "Vendor account", robots: { index: false, follow: false } };

const applicationStates = {
  new: {
    label: "Under review",
    description: "Zoom Dispatch will contact you using the phone number on your application.",
    action: null,
  },
  approved: {
    label: "Approved",
    description: "Your business is approved. Set weekly pickup days, request individual pickup runs, and review their deliveries here.",
    action: { label: "Manage vendor pickups", href: "/vendors/pickups" },
  },
  rejected: {
    label: "Not approved",
    description: "Contact dispatch if you have questions about the decision.",
    action: { label: "Contact dispatch", href: "/support" },
  },
  notStarted: {
    label: "Not started",
    description: "Submit your business details to apply for vendor pickups. If you applied before creating an account, contact dispatch for help with your existing application.",
    action: { label: "Continue vendor application", href: "/vendors/signup" },
  },
};

export default async function VendorAccountPage() {
  const user = await requireVendorAccount();
  const [application, dashboard] = await Promise.all([
    getVendorApplication(user.id),
    getDeliveryDashboard(user.id, "vendor"),
  ]);
  const status = application?.status ?? "notStarted";
  const { label, description, action } = applicationStates[status];

  return (
    <section className={`wrap ${styles.dashboard}`} aria-labelledby="vendor-account-heading">
      <RefreshActiveDeliveries active={dashboard.active > 0} />
      <header className={styles.summary}>
        <div className={styles.summaryTop}>
          <div>
            <h1 id="vendor-account-heading">Vendor dashboard</h1>
            <p className={styles.greeting}>Hello, {user.name}</p>
            {application && <p className={styles.businessName}>{application.business_name}</p>}
            <p className={styles.email}>{user.email}</p>
          </div>
          <AccountAvatar name={user.name} photo={user.image} fallback="V" />
          <Link className={`button ${styles.request}`} href="/send">Request pickup</Link>
        </div>
        {application && (
          <dl className={styles.businessDetails}>
            <div>
              <dt>Pickup area</dt>
              <dd>{application.pickup_area}</dd>
            </div>
            {application.instagram && (
              <div>
                <dt>Instagram</dt>
                <dd>
                  <a href={`https://www.instagram.com/${encodeURIComponent(application.instagram.slice(1))}/`}>
                    {application.instagram}
                  </a>
                </dd>
              </div>
            )}
          </dl>
        )}
      </header>

      <DeliveryMetrics dashboard={dashboard} />

      <section className={styles.panel} aria-labelledby="vendor-recent-heading">
        <div className={styles.panelHeading}>
          <h2 id="vendor-recent-heading">Recent deliveries</h2>
          <Link href="/vendors/orders">View all orders</Link>
        </div>
        <DeliveryList deliveries={dashboard.recent} path="/vendors/orders" />
      </section>

      <section className={styles.panel} aria-labelledby="vendor-status-heading">
        <h2 id="vendor-status-heading">Application status</h2>
        <span className={styles.badge} data-status={status}>{label}</span>
        <p className={styles.description}>{description}</p>
        {action && <Link className={`button ${styles.primaryAction}`} href={action.href}>{action.label}</Link>}
      </section>
    </section>
  );
}
