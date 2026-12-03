import "server-only";
import { getDatabase } from "./db";
import type { DispatchAddress, OrderStatus } from "./dispatch";

export type VendorPickupScheduleStatus = "pending" | "active" | "declined" | "cancelled";
export type VendorPickupRunStatus = "pending" | "confirmed" | "declined" | "cancelled";

export type VendorPickupSchedule = {
  id: string;
  vendor_id: string;
  business_name: string;
  weekday_numbers: number[];
  pickup_window_start: string;
  pickup_window_end: string;
  pickup_address: DispatchAddress;
  status: VendorPickupScheduleStatus;
  created_at: Date;
};

export type VendorPickupRun = {
  id: string;
  schedule_id: string;
  business_name: string;
  scheduled_for: string;
  pickup_window_start: string;
  pickup_window_end: string;
  pickup_address: DispatchAddress;
  expected_deliveries: number;
  status: VendorPickupRunStatus;
  created_at: Date;
  delivery_count?: number;
};

export type VendorPickupDelivery = {
  id: string;
  order_code: string;
  status: OrderStatus;
  recipient: string;
  parcel: string;
  dropoff_area: string;
};

const scheduleColumns = `s.id,s.vendor_id,v.business_name,s.weekday_numbers,
  s.pickup_window_start::text,s.pickup_window_end::text,s.pickup_address,s.status,s.created_at`;
const runColumns = `r.id,r.schedule_id,v.business_name,r.scheduled_for::text,
  r.pickup_window_start::text,r.pickup_window_end::text,r.pickup_address,
  r.expected_deliveries,r.status,r.created_at`;

export async function getVendorPickupSchedules(userId: string) {
  const { rows } = await getDatabase().query<VendorPickupSchedule>(`
    SELECT ${scheduleColumns} FROM vendor_pickup_schedules s
    JOIN vendors v ON v.id=s.vendor_id WHERE v.account_user_id=$1
    ORDER BY CASE s.status WHEN 'pending' THEN 0 WHEN 'active' THEN 1 ELSE 2 END,
      s.created_at DESC,s.id
  `, [userId]);
  return rows;
}

export async function getVendorPickupSchedule(userId: string, scheduleId: string) {
  const { rows: [schedule] } = await getDatabase().query<VendorPickupSchedule>(`
    SELECT ${scheduleColumns} FROM vendor_pickup_schedules s
    JOIN vendors v ON v.id=s.vendor_id WHERE v.account_user_id=$1 AND s.id=$2
  `, [userId, scheduleId]);
  return schedule ?? null;
}

export async function getVendorPickupRuns(userId: string) {
  const { rows } = await getDatabase().query<VendorPickupRun>(`
    SELECT ${runColumns} FROM vendor_pickup_runs r
    JOIN vendors v ON v.id=r.vendor_id WHERE v.account_user_id=$1
    ORDER BY r.scheduled_for DESC,r.created_at DESC,r.id
  `, [userId]);
  return rows;
}

export async function getVendorPickupRun(userId: string, runId: string) {
  const { rows: [run] } = await getDatabase().query<VendorPickupRun>(`
    SELECT ${runColumns} FROM vendor_pickup_runs r
    JOIN vendors v ON v.id=r.vendor_id WHERE v.account_user_id=$1 AND r.id=$2
  `, [userId, runId]);
  return run ?? null;
}

export async function getVendorPickupRunDeliveries(userId: string, runId: string) {
  const { rows } = await getDatabase().query<VendorPickupDelivery>(`
    SELECT r.id,o.order_code,o.status,r.recipient,r.parcel,
      o.dropoff_address->>'area' AS dropoff_area
    FROM vendor_pickup_runs pr
    JOIN vendors v ON v.id=pr.vendor_id AND v.account_user_id=$1
    JOIN rider_requests r ON r.vendor_pickup_run_id=pr.id AND r.user_id=$1
    JOIN orders o ON o.id=r.order_id
    WHERE pr.id=$2 ORDER BY r.created_at,r.id
  `, [userId, runId]);
  return rows;
}

export async function getOwnerVendorPickupReviews() {
  const [schedules, runs] = await Promise.all([
    getDatabase().query<VendorPickupSchedule>(`
      SELECT ${scheduleColumns} FROM vendor_pickup_schedules s
      JOIN vendors v ON v.id=s.vendor_id WHERE s.status IN ('pending','active','declined')
      ORDER BY CASE s.status WHEN 'pending' THEN 0 ELSE 1 END,s.created_at DESC,s.id LIMIT 100
    `),
    getDatabase().query<VendorPickupRun>(`
      SELECT ${runColumns},
        (SELECT count(*)::int FROM rider_requests rr WHERE rr.vendor_pickup_run_id=r.id) AS delivery_count
      FROM vendor_pickup_runs r JOIN vendors v ON v.id=r.vendor_id
      WHERE r.status IN ('pending','confirmed','declined','cancelled')
      ORDER BY CASE r.status WHEN 'pending' THEN 0 ELSE 1 END,r.scheduled_for DESC,r.created_at DESC,r.id LIMIT 100
    `),
  ]);
  return { schedules: schedules.rows, runs: runs.rows };
}
