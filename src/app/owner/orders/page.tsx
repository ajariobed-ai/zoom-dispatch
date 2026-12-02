import type { Metadata } from "next";
import Link from "next/link";
import { requireOwner } from "@/lib/auth";
import { statusLabels } from "@/lib/dispatch";
import { getOrderPage, pageSize } from "@/lib/owner-data";
import { OwnerDate, OwnerPagination, OwnerShell, readPage } from "../owner-shell";

export const metadata: Metadata = { title: "Orders", robots: { index: false, follow: false } };

export default async function OwnerOrdersPage({ searchParams }: { searchParams: Promise<{ page?: string | string[] }> }) {
  await requireOwner();
  const page = readPage((await searchParams).page);
  const orders = await getOrderPage(page);

  return (
    <OwnerShell active="/owner/orders">
      <div className="owner-heading">
        <h1>Orders</h1>
        <Link className="button" href="/owner/orders/new">Create order</Link>
      </div>
      {orders.length === 0 && <p className="owner-card">{page === 1 ? "No orders yet." : "No orders on this page."}</p>}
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
      <OwnerPagination route="/owner/orders" page={page} hasNext={orders.length > pageSize} />
    </OwnerShell>
  );
}
