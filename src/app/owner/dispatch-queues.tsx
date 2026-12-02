import Link from "next/link";
import { complaintLabels } from "@/lib/complaints";
import { statusLabels } from "@/lib/dispatch";
import type { OwnerComplaint, OrderSummary } from "@/lib/owner-data";
import { AdvanceOrderButton } from "./advance-order-button";

type QueueOrder = Pick<OrderSummary, "id" | "order_code" | "status" | "dropoff_area"> & { test_paid: boolean };

export function DispatchQueues({ activeOrders, failedOrders, complaints }: {
  activeOrders: QueueOrder[];
  failedOrders: QueueOrder[];
  complaints: OwnerComplaint[];
}) {
  return (
    <div className="owner-grid owner-two my-5 items-start">
      <section className="owner-card owner-list" aria-labelledby="dispatch-issues">
        <div className="owner-row">
          <h2 id="dispatch-issues">Delivery issues</h2>
          <Link href="/owner/complaints" className="text-link">All complaints</Link>
        </div>
        {complaints.length === 0 && failedOrders.length === 0 && <p>No open complaints or failed deliveries.</p>}
        <ul className="divide-y divide-slate-200">
          {complaints.map((item) => (
            <li key={item.id} className="owner-row py-2">
              <div><strong>{complaintLabels[item.type]}</strong><p className="owner-code text-sm">{item.order_code}</p></div>
              <Link className="text-link" href={`/owner/complaints#complaint-${item.id}`}>Review complaint<span className="sr-only"> for {item.order_code}</span></Link>
            </li>
          ))}
          {failedOrders.map((order) => (
            <li key={order.id} className="owner-row py-2">
              <div><strong>Failed delivery</strong><p className="owner-code text-sm">{order.order_code}</p></div>
              <Link className="text-link" href={`/owner/orders/${order.id}`}>View order<span className="sr-only"> {order.order_code}</span></Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="owner-card owner-list" aria-labelledby="dispatch-active-orders">
        <div className="owner-row">
          <h2 id="dispatch-active-orders">Active orders</h2>
          <Link href="/owner/orders" className="text-link">All orders</Link>
        </div>
        {activeOrders.length === 0 && <p>No active orders.</p>}
        <ul className="divide-y divide-slate-200">
          {activeOrders.map((order) => (
            <li key={order.id} className="owner-row items-start py-2">
              <div>
                <Link className="text-link owner-code" href={`/owner/orders/${order.id}`}>{order.order_code}</Link>
                <p className="text-sm">{statusLabels[order.status]}{order.dropoff_area && ` · ${order.dropoff_area}`}</p>
                {order.test_paid && <p className="text-sm font-semibold text-amber-800">
                  Paystack test payment · No money collected.
                  {process.env.VERCEL_ENV === "production" && " Test booking · Do not dispatch."}
                </p>}
              </div>
              {order.test_paid && process.env.VERCEL_ENV === "production" ? (
                <span className="text-sm font-semibold text-amber-800">Test only</span>
              ) : order.status === "order_received" ? (
                <Link className="button owner-secondary" href={`/owner/orders/${order.id}`}>Assign rider</Link>
              ) : (
                <AdvanceOrderButton key={order.status} id={order.id} code={order.order_code} status={order.status} />
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
