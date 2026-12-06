import "server-only";
import { getDatabase } from "./db";
import type { DispatchAddress, OrderStatus } from "./dispatch";
import type { ComplaintType } from "./complaints";

export type VendorStatus = "new" | "approved" | "rejected";
export type Vendor = {
  id: string;
  business_name: string;
  owner_name: string;
  phone: string;
  instagram: string | null;
  pickup_area: string;
  weekly_deliveries: number;
  status: VendorStatus;
  created_at: Date;
};

export type OrderSummary = {
  id: string;
  order_code: string;
  business_name: string | null;
  pickup_area: string | null;
  dropoff_area: string | null;
  rider_name: string | null;
  status: OrderStatus;
  created_at: Date;
};

export type OwnerOrder = Omit<OrderSummary, "pickup_area" | "dropoff_area"> & {
  pickup_address: DispatchAddress;
  dropoff_address: DispatchAddress;
};

export type OrderUpdate = {
  id: string;
  status: OrderStatus;
  note: string | null;
  created_at: Date;
};

export type OwnerComplaint = {
  id: string;
  order_code: string;
  type: ComplaintType;
  description: string;
  status: "open" | "resolved";
  created_at: Date;
  has_photo: boolean;
};

export type OwnerOverviewCounts = {
  customerCount: number;
  vendorCount: number;
  newVendorCount: number;
  activePickupScheduleCount: number;
  pendingPickupScheduleCount: number;
  pendingPickupRunCount: number;
  needsRiderCount: number;
  inProgressOrderCount: number;
  deliveredOrderCount: number;
  failedOrderCount: number;
  availableRiderCount: number;
  busyRiderCount: number;
  offlineRiderCount: number;
  openComplaintCount: number;
  complaintCount: number;
};

export const pageSize = 30;

export const ownerOrderGroups = ["needs-rider", "in-progress", "delivered", "failed"] as const;
export type OwnerOrderGroup = (typeof ownerOrderGroups)[number];

export const ownerOrderGroupLabels: Record<OwnerOrderGroup, string> = {
  "needs-rider": "Needs rider",
  "in-progress": "In progress",
  delivered: "Delivered",
  failed: "Failed",
};

export async function getOverviewCounts(): Promise<OwnerOverviewCounts> {
  const { rows } = await getDatabase().query<OwnerOverviewCounts>(`
    SELECT
      (SELECT count(*)::int FROM "user" u
        WHERE u."accountType" = 'customer'
          AND NOT EXISTS (SELECT 1 FROM vendors v WHERE v.account_user_id = u.id)
          AND NOT EXISTS (SELECT 1 FROM dispatch_riders r WHERE r.user_id = u.id)
          AND NOT EXISTS (SELECT 1 FROM dispatch_owner_access a WHERE a.user_id = u.id)
      ) AS "customerCount",
      (SELECT count(*)::int FROM vendors) AS "vendorCount",
      (SELECT count(*)::int FROM vendors WHERE status = 'new') AS "newVendorCount",
      (SELECT count(*)::int FROM vendor_pickup_schedules WHERE status = 'active') AS "activePickupScheduleCount",
      (SELECT count(*)::int FROM vendor_pickup_schedules WHERE status = 'pending') AS "pendingPickupScheduleCount",
      (SELECT count(*)::int FROM vendor_pickup_runs WHERE status = 'pending') AS "pendingPickupRunCount",
      (SELECT count(*)::int FROM orders WHERE status = 'order_received') AS "needsRiderCount",
      (SELECT count(*)::int FROM orders WHERE status IN ('rider_assigned','picked_up','on_the_way')) AS "inProgressOrderCount",
      (SELECT count(*)::int FROM orders WHERE status = 'delivered') AS "deliveredOrderCount",
      (SELECT count(*)::int FROM orders WHERE status = 'failed') AS "failedOrderCount",
      (SELECT count(*)::int FROM dispatch_riders r
        WHERE r.enabled AND r.online AND r.user_id IS NOT NULL
          AND r.heartbeat_at > clock_timestamp() - interval '90 seconds'
          AND NOT EXISTS (SELECT 1 FROM rider_jobs j WHERE j.rider_id = r.id AND j.state IN ('offered','accepted'))
      ) AS "availableRiderCount",
      (SELECT count(DISTINCT r.id)::int FROM dispatch_riders r JOIN rider_jobs j ON j.rider_id = r.id AND j.state IN ('offered','accepted')
      ) AS "busyRiderCount",
      (SELECT count(*)::int FROM dispatch_riders r WHERE NOT (
        r.enabled AND r.online AND r.user_id IS NOT NULL AND r.heartbeat_at > clock_timestamp() - interval '90 seconds'
      )) AS "offlineRiderCount",
      (SELECT count(*)::int FROM complaints WHERE status = 'open') AS "openComplaintCount",
      (SELECT count(*)::int FROM complaints) AS "complaintCount"
  `);
  return rows[0];
}

export async function getVendorPage(page: number) {
  return (await getDatabase().query<Vendor>(`
    SELECT id, business_name, owner_name, phone, instagram, pickup_area, weekly_deliveries, status, created_at
    FROM vendors
    ORDER BY (status = 'new') DESC, created_at DESC, id DESC LIMIT $1 OFFSET $2
  `, [pageSize + 1, (page - 1) * pageSize])).rows;
}

export async function getApprovedVendors() {
  return (await getDatabase().query<Pick<Vendor, "id" | "business_name">>(
    "SELECT id, business_name FROM vendors WHERE status = 'approved' ORDER BY business_name, id",
  )).rows;
}

export async function getOrderGroupCounts() {
  const { rows: [counts] } = await getDatabase().query<Record<OwnerOrderGroup, number>>(`
    SELECT
      count(*) FILTER (WHERE status='order_received')::int AS "needs-rider",
      count(*) FILTER (WHERE status IN ('rider_assigned','picked_up','on_the_way'))::int AS "in-progress",
      count(*) FILTER (WHERE status='delivered')::int AS delivered,
      count(*) FILTER (WHERE status='failed')::int AS failed
    FROM orders
  `);
  return counts;
}

export async function getOrderPage(page: number, group: OwnerOrderGroup) {
  return (await getDatabase().query<OrderSummary & {dispatch_status:string|null}>(`
    WITH classified_orders AS (
      SELECT o.id, o.order_code, v.business_name, o.pickup_address->>'area' AS pickup_area,
             o.dropoff_address->>'area' AS dropoff_area, o.rider_name, o.status, o.created_at,
             CASE WHEN o.status='order_received' AND q.waiting THEN
             CASE WHEN NOT p.enabled THEN 'Pilot paused'
                 WHEN j.id IS NOT NULL THEN 'Offer pending' ELSE 'Waiting for rider' END
             END AS dispatch_status
      FROM orders o LEFT JOIN vendors v ON v.id = o.vendor_id
      LEFT JOIN dispatch_queue q ON q.order_id=o.id
      LEFT JOIN dispatch_pilot p ON p.singleton
      LEFT JOIN rider_jobs j ON j.order_id=o.id AND j.state='offered' AND j.expires_at > clock_timestamp()
    )
    SELECT id, order_code, business_name, pickup_area, dropoff_area, rider_name, status, created_at, dispatch_status
    FROM classified_orders
    WHERE CASE $3
      WHEN 'needs-rider' THEN status='order_received'
      WHEN 'in-progress' THEN status IN ('rider_assigned','picked_up','on_the_way')
      WHEN 'delivered' THEN status='delivered'
      WHEN 'failed' THEN status='failed'
      ELSE false
    END
    ORDER BY created_at DESC, id DESC LIMIT $1 OFFSET $2
  `, [pageSize + 1, (page - 1) * pageSize, group])).rows;
}

export async function getDashboardOrders(status: "active" | "failed") {
  return (await getDatabase().query<Pick<OrderSummary, "id" | "order_code" | "status" | "dropoff_area">>(`
    SELECT o.id, o.order_code, o.status, o.dropoff_address->>'area' AS dropoff_area
    FROM orders o
    WHERE CASE WHEN $1 = 'failed' THEN o.status = 'failed' ELSE o.status NOT IN ('delivered', 'failed') END
    ORDER BY o.created_at DESC, o.id DESC LIMIT 5
  `, [status])).rows;
}

export async function getOrder(id: string) {
  return (await getDatabase().query<OwnerOrder>(`
    SELECT o.id, o.order_code, v.business_name, o.pickup_address, o.dropoff_address,
           o.rider_name, o.status, o.created_at
    FROM orders o LEFT JOIN vendors v ON v.id = o.vendor_id WHERE o.id = $1
  `, [id])).rows[0];
}

export async function getOrderHistory(id: string) {
  return (await getDatabase().query<OrderUpdate>(`
    SELECT id, status, note, created_at FROM status_updates
    WHERE order_id = $1 ORDER BY created_at, id
  `, [id])).rows;
}

export async function getComplaintPage(page: number) {
  return (await getDatabase().query<OwnerComplaint>(`
    SELECT c.id, c.order_code, c.type, c.description, c.status, c.created_at,
           EXISTS (SELECT 1 FROM complaint_photos p WHERE p.complaint_id = c.id) AS has_photo
    FROM complaints c
    ORDER BY (c.status = 'open') DESC, c.created_at DESC, c.id DESC LIMIT $1 OFFSET $2
  `, [pageSize + 1, (page - 1) * pageSize])).rows;
}
