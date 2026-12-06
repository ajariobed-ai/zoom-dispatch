import type { Metadata } from "next";
import Link from "next/link";
import { requireOwner } from "@/lib/auth";
import { statusLabels } from "@/lib/dispatch";
import { getOrderGroupCounts, getOrderPage, ownerOrderGroups, ownerOrderGroupLabels, pageSize, type OwnerOrderGroup } from "@/lib/owner-data";
import { OwnerDate, OwnerPagination, OwnerShell, readPage } from "../owner-shell";

export const metadata: Metadata = { title: "Orders", robots: { index: false, follow: false } };

const groupFrom = (value?: string | string[]): OwnerOrderGroup =>
  typeof value === "string" && ownerOrderGroups.includes(value as OwnerOrderGroup) ? value as OwnerOrderGroup : "needs-rider";

const emptyMessages: Record<OwnerOrderGroup, string> = {
  "needs-rider": "No real orders are waiting for a rider.",
  "in-progress": "No deliveries are currently in progress.",
  delivered: "No deliveries have been completed yet.",
  failed: "No failed deliveries.",
  "test-bookings": "No test bookings.",
};

export default async function OwnerOrdersPage({ searchParams }: { searchParams: Promise<{ page?: string | string[]; group?: string | string[] }> }) {
  await requireOwner();
  const params = await searchParams;
  const page = readPage(params.page);
  const group = groupFrom(params.group);
  const [orders, counts] = await Promise.all([getOrderPage(page, group), getOrderGroupCounts()]);

  return (
    <OwnerShell active="/owner/orders">
      <div className="owner-heading">
        <h1>Orders</h1>
        <Link className="button" href="/owner/orders/new">Create order</Link>
      </div>
      <nav className="owner-order-groups" aria-label="Order groups">
        {ownerOrderGroups.map(key => <Link key={key} href={`/owner/orders?group=${key}`} aria-current={group === key ? "page" : undefined}>
          <span>{ownerOrderGroupLabels[key]}</span><span className="owner-order-count">{counts[key]}</span>
        </Link>)}
      </nav>
      {orders.length === 0 && <p className="owner-card">{page === 1 ? emptyMessages[group] : "No orders on this page."}</p>}
      <div className="owner-list">
        {orders.slice(0, pageSize).map((order) => (
          <article className="owner-card" key={order.id}>
            <div className="owner-row">
              <h2><Link className="text-link owner-code" href={`/owner/orders/${order.id}`}>{order.order_code}</Link></h2>
              <span className="owner-status" data-status={order.status}>{statusLabels[order.status]}</span>
            </div>
            <dl className="owner-details">
              {order.dispatch_status && <div><dt>Dispatch</dt><dd>{order.dispatch_status}</dd></div>}
              <div><dt>Vendor</dt><dd>{order.business_name ?? "Direct order"}</dd></div>
              <div><dt>Pickup</dt><dd>{order.pickup_area ?? "Area unavailable"}</dd></div>
              <div><dt>Drop-off</dt><dd>{order.dropoff_area ?? "Area unavailable"}</dd></div>
              <div><dt>Rider</dt><dd>{order.rider_name ?? "Not assigned"}</dd></div>
              <div><dt>Created</dt><dd><OwnerDate value={order.created_at} /></dd></div>
            </dl>
            {order.test_paid && <p className="mt-3 font-semibold text-amber-800">
              Paystack test payment confirmed · No real money collected.
              {process.env.VERCEL_ENV === "production" && " Test booking · Do not dispatch."}
            </p>}
          </article>
        ))}
      </div>
      <OwnerPagination route="/owner/orders" page={page} hasNext={orders.length > pageSize} group={group} />
    </OwnerShell>
  );
}
