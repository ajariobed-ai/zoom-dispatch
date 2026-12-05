import "server-only";
import { getDatabase } from "./db";
import type { OrderStatus } from "./dispatch";

type RequestStatus = "pending" | "declined";

export type AccountDelivery = {
  id: string;
  order_code: string | null;
  dropoff_area: string | null;
  status: OrderStatus | RequestStatus;
  test_paid: boolean;
  dispatch_ready: boolean;
};

export type ClientDelivery = AccountDelivery & {
  recipient: string;
  category: "ring" | "city";
  starting_fee: number;
  price_locked: boolean;
  agreed_fee: number | null;
  decline_reason: string | null;
};

type DeliveryProfile = "client" | "vendor";

const clientOrders = `
  SELECT r.order_id AS id
  FROM rider_requests r
  WHERE r.user_id = $1 AND r.order_id IS NOT NULL
`;

const vendorOrders = `
  SELECT o.id
  FROM orders o JOIN vendors v ON v.id = o.vendor_id
  WHERE v.account_user_id = $1
  UNION
  ${clientOrders}
`;

const ownedOrders = (profile: DeliveryProfile) => profile === "vendor" ? vendorOrders : clientOrders;

const deliveryLedger = (profile: DeliveryProfile) => `
  WITH owned_orders AS (${ownedOrders(profile)}),
  deliveries AS (
    SELECT o.id, o.order_code, o.dropoff_address->>'area' AS dropoff_area, o.status,
           c.booking_id IS NOT NULL AS test_paid,
           EXISTS (SELECT 1 FROM dispatch_queue q WHERE q.order_id=o.id AND q.waiting) AS dispatch_ready,
           CASE WHEN r.price_locked THEN r.starting_fee END AS fixed_price,
           o.created_at, o.status = 'failed' OR EXISTS (
             SELECT 1 FROM complaints c WHERE c.order_code = o.order_code AND c.status = 'open'
           ) AS has_issue
    FROM orders o JOIN owned_orders owned ON owned.id = o.id
    LEFT JOIN rider_requests r ON r.order_id=o.id
    LEFT JOIN parcel_checkouts c ON c.booking_id=r.id
    UNION ALL
    SELECT r.id, NULL, r.dropoff->>'area', r.status, false, false, NULL, r.created_at, r.status = 'declined'
    FROM rider_requests r
    WHERE r.user_id = $1 AND r.order_id IS NULL
  )
`;

export async function getDeliveryDashboard(userId: string, profile: DeliveryProfile) {
  const { rows: [dashboard] } = await getDatabase().query<{
    active: number;
    delivered: number;
    issues: number;
    recent: AccountDelivery[];
  }>(`${deliveryLedger(profile)}
    SELECT
      count(*) FILTER (WHERE status IN ('pending','order_received','rider_assigned','picked_up','on_the_way'))::int AS active,
      count(*) FILTER (WHERE status = 'delivered')::int AS delivered,
      count(*) FILTER (WHERE has_issue)::int AS issues,
      COALESCE((
        SELECT jsonb_agg(to_jsonb(recent) - 'created_at' ORDER BY created_at DESC, id DESC)
        FROM (
          SELECT id, order_code, dropoff_area, status, test_paid, dispatch_ready, created_at
          FROM deliveries ORDER BY created_at DESC, id DESC LIMIT 5
        ) recent
      ), '[]'::jsonb) AS recent
    FROM deliveries
  `, [userId]);
  return dashboard;
}

export const deliveryPageSize = 20;

export const readDeliveryPage = (value?: string | string[]) =>
  typeof value === "string" && /^[1-9][0-9]{0,5}$/.test(value) ? Number(value) : 1;

export async function getVendorDeliveries(userId: string, page: number) {
  const { rows } = await getDatabase().query<AccountDelivery & { fixed_price: number | null }>(`${deliveryLedger("vendor")}
    SELECT id, order_code, dropoff_area, status, test_paid, dispatch_ready, fixed_price FROM deliveries
    ORDER BY created_at DESC, id DESC LIMIT $2 OFFSET $3
  `, [userId, deliveryPageSize + 1, (page - 1) * deliveryPageSize]);
  return rows;
}

export async function getClientOrders(userId: string, page: number) {
  const { rows } = await getDatabase().query<ClientDelivery>(`
    SELECT r.id, r.recipient, r.category, r.starting_fee, r.agreed_fee, r.decline_reason, r.price_locked,
      c.booking_id IS NOT NULL AS test_paid,
      EXISTS (SELECT 1 FROM dispatch_queue q WHERE q.order_id=o.id AND q.waiting) AS dispatch_ready,
      o.order_code, COALESCE(o.dropoff_address->>'area', r.dropoff->>'area') AS dropoff_area,
      COALESCE(o.status, r.status) AS status
    FROM rider_requests r LEFT JOIN orders o ON o.id=r.order_id
    LEFT JOIN parcel_checkouts c ON c.booking_id=r.id
    WHERE r.user_id=$1
    ORDER BY COALESCE(o.created_at,r.created_at) DESC, COALESCE(o.id,r.id) DESC
    LIMIT $2 OFFSET $3
  `, [userId, deliveryPageSize + 1, (page - 1) * deliveryPageSize]);
  return rows;
}

export type DeliveryHistory = {
  order_code: string;
  dropoff_area: string | null;
  status: OrderStatus;
  test_paid: boolean;
  dispatch_ready: boolean;
  history: { id: string; status: OrderStatus; recorded_at: string }[];
  pickup_proof: { recorded_at: string } | null;
  proof: { method: "photo" | "recipient_confirmation"; recipient_name: string | null; recorded_at: string } | null;
};

export async function getDeliveryTimeline(userId: string, orderCode: string, profile: DeliveryProfile) {
  const { rows } = await getDatabase().query<DeliveryHistory>(`
    WITH owned_orders AS (${ownedOrders(profile)})
    SELECT o.order_code, o.dropoff_address->>'area' AS dropoff_area, o.status,
      EXISTS (SELECT 1 FROM rider_requests r JOIN parcel_checkouts c ON c.booking_id=r.id WHERE r.order_id=o.id) AS test_paid,
      EXISTS (SELECT 1 FROM dispatch_queue q WHERE q.order_id=o.id AND q.waiting) AS dispatch_ready,
      COALESCE((
        SELECT jsonb_agg(jsonb_build_object('id', u.id, 'status', u.status, 'recorded_at', u.created_at)
                         ORDER BY u.created_at, u.id)
        FROM status_updates u WHERE u.order_id = o.id
      ), '[]'::jsonb) AS history
      ,(SELECT jsonb_build_object('method', p.method, 'recipient_name', p.recipient_name, 'recorded_at', p.recorded_at)
        FROM delivery_proofs p WHERE p.order_id=o.id) AS proof
      ,(SELECT jsonb_build_object('recorded_at', p.recorded_at)
        FROM pickup_photo_proofs p WHERE p.order_id=o.id) AS pickup_proof
    FROM orders o JOIN owned_orders owned ON owned.id = o.id
    WHERE o.order_code = $2
  `, [userId, orderCode]);
  return rows[0] ?? null;
}
