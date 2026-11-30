import "server-only";
import { getDatabase } from "./db";
import type { OrderStatus } from "./dispatch";

type RequestStatus = "pending" | "declined";

export type VendorDelivery = {
  id: string;
  order_code: string | null;
  dropoff_area: string | null;
  status: OrderStatus | RequestStatus;
};

const ownedOrders = `
  SELECT o.id
  FROM orders o JOIN vendors v ON v.id = o.vendor_id
  WHERE v.account_user_id = $1
  UNION
  SELECT r.order_id
  FROM rider_requests r
  WHERE r.user_id = $1 AND r.order_id IS NOT NULL
`;

const vendorLedger = `
  WITH owned_orders AS (${ownedOrders}),
  deliveries AS (
    SELECT o.id, o.order_code, o.dropoff_address->>'area' AS dropoff_area, o.status,
           o.created_at, o.status = 'failed' OR EXISTS (
             SELECT 1 FROM complaints c WHERE c.order_code = o.order_code AND c.status = 'open'
           ) AS has_issue
    FROM orders o JOIN owned_orders owned ON owned.id = o.id
    UNION ALL
    SELECT r.id, NULL, r.dropoff->>'area', r.status, r.created_at, r.status = 'declined'
    FROM rider_requests r
    WHERE r.user_id = $1 AND r.order_id IS NULL
  )
`;

export async function getVendorDashboard(userId: string) {
  const { rows: [dashboard] } = await getDatabase().query<{
    active: number;
    delivered: number;
    issues: number;
    recent: VendorDelivery[];
  }>(`${vendorLedger}
    SELECT
      count(*) FILTER (WHERE status IN ('pending','order_received','rider_assigned','picked_up','on_the_way'))::int AS active,
      count(*) FILTER (WHERE status = 'delivered')::int AS delivered,
      count(*) FILTER (WHERE has_issue)::int AS issues,
      COALESCE((
        SELECT jsonb_agg(to_jsonb(recent) - 'created_at' ORDER BY created_at DESC, id DESC)
        FROM (
          SELECT id, order_code, dropoff_area, status, created_at
          FROM deliveries ORDER BY created_at DESC, id DESC LIMIT 5
        ) recent
      ), '[]'::jsonb) AS recent
    FROM deliveries
  `, [userId]);
  return dashboard;
}

export const vendorOrderPageSize = 20;

export async function getVendorDeliveries(userId: string, page: number) {
  const { rows } = await getDatabase().query<VendorDelivery>(`${vendorLedger}
    SELECT id, order_code, dropoff_area, status FROM deliveries
    ORDER BY created_at DESC, id DESC LIMIT $2 OFFSET $3
  `, [userId, vendorOrderPageSize + 1, (page - 1) * vendorOrderPageSize]);
  return rows;
}

export async function getVendorDeliveryTimeline(userId: string, orderCode: string) {
  const { rows } = await getDatabase().query<{
    order_code: string;
    dropoff_area: string | null;
    status: OrderStatus;
    history: { id: string; status: OrderStatus; recorded_at: string }[];
  }>(`
    WITH owned_orders AS (${ownedOrders})
    SELECT o.order_code, o.dropoff_address->>'area' AS dropoff_area, o.status,
      COALESCE((
        SELECT jsonb_agg(jsonb_build_object('id', u.id, 'status', u.status, 'recorded_at', u.created_at)
                         ORDER BY u.created_at, u.id)
        FROM status_updates u WHERE u.order_id = o.id
      ), '[]'::jsonb) AS history
    FROM orders o JOIN owned_orders owned ON owned.id = o.id
    WHERE o.order_code = $2
  `, [userId, orderCode]);
  return rows[0] ?? null;
}
