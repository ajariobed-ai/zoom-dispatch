import type { Metadata } from "next";
import Link from "next/link";
import { getVendorApplication, requireVendorAccount } from "@/lib/vendor-account";
import { getVendorDashboard } from "@/lib/vendor-deliveries";
import { VendorDeliveryList } from "../vendor-delivery-list";
import { VendorAvatar } from "./vendor-avatar";
import styles from "./vendor-dashboard.module.css";

export const metadata: Metadata = { title: "Vendor account", robots: { index: false, follow: false } };

const applicationStates = {
  new: {
    label: "Under review",
    description: "Zoom Dispatch will contact you using the phone number on your application.",
    action: null,
  },
  approved: {
    label: "Approved",
    description: "Your business is approved for vendor pickups. Contact dispatch to arrange your pickup schedule.",
    action: { label: "Arrange vendor pickups", href: "/send/batch" },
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
    getVendorDashboard(user.id),
  ]);
  const status = application?.status ?? "notStarted";
  const { label, description, action } = applicationStates[status];

  return (
    <section className={`wrap ${styles.dashboard}`} aria-labelledby="vendor-account-heading">
      <header className={styles.summary}>
        <div className={styles.summaryTop}>
          <div>
            <h1 id="vendor-account-heading">Vendor dashboard</h1>
            <p className={styles.greeting}>Hello, {user.name}</p>
            {application && <p className={styles.businessName}>{application.business_name}</p>}
            <p className={styles.email}>{user.email}</p>
          </div>
          <VendorAvatar name={user.name} photo={user.image} />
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

      <dl className={styles.metrics} aria-label="Delivery summary">
        <div><dt>Active deliveries</dt><dd>{dashboard.active}</dd></div>
        <div><dt>Delivered</dt><dd>{dashboard.delivered}</dd></div>
        <div><dt>Issues</dt><dd>{dashboard.issues}</dd></div>
      </dl>

      <section className={styles.panel} aria-labelledby="vendor-recent-heading">
        <div className={styles.panelHeading}>
          <h2 id="vendor-recent-heading">Recent deliveries</h2>
          <Link href="/vendors/orders">View all orders</Link>
        </div>
        <VendorDeliveryList deliveries={dashboard.recent} />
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
