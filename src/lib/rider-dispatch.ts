import "server-only";
import type { PoolClient } from "pg";
import { getDatabase } from "./db";
import { nextStatuses, type DispatchAddress, type OrderStatus } from "./dispatch";
import type { DeliveryProofInput, PrivatePhoto } from "./delivery-proof";

export async function clientPilotEnabled(db: PoolClient | ReturnType<typeof getDatabase> = getDatabase()) {
  const {rows:[pilot]} = await db.query<{enabled:boolean}>("SELECT enabled FROM dispatch_pilot");
  return pilot?.enabled === true;
}

export async function setClientPilot(db: PoolClient, enabled: boolean) {
  await db.query("UPDATE dispatch_pilot SET enabled=$1",[enabled]);
  if (!enabled) {
    await db.query(`WITH paused AS (
      UPDATE rider_jobs SET state='withdrawn',ended_at=clock_timestamp(),round=NULL
      WHERE state='offered' RETURNING rider_id
    ) UPDATE dispatch_riders SET available_since=clock_timestamp() WHERE id IN (SELECT rider_id FROM paused)`);
  }
  await refreshDispatch(db);
}

export async function withDispatch<T>(run: (db: PoolClient) => Promise<T>) {
  const db = await getDatabase().connect();
  try {
    await db.query("BEGIN");
    await db.query("SELECT pg_advisory_xact_lock(793028449)");
    const result = await run(db);
    await db.query("COMMIT");
    return result;
  } catch (error) {
    await db.query("ROLLBACK");
    throw error;
  } finally {
    db.release();
  }
}

const online = "r.enabled AND r.user_id IS NOT NULL AND r.online AND r.heartbeat_at > clock_timestamp() - interval '90 seconds'";
const free = `${online} AND NOT EXISTS (
  SELECT 1 FROM rider_jobs j WHERE j.rider_id=r.id AND j.state IN ('offered','accepted')
)`;
const clientBooking = `(o.vendor_id IS NULL AND u."accountType"='customer'
  AND NOT EXISTS (SELECT 1 FROM vendors v WHERE v.account_user_id=u.id)
  AND NOT EXISTS (SELECT 1 FROM dispatch_riders r WHERE r.user_id=u.id)
  AND NOT EXISTS (SELECT 1 FROM dispatch_owner_access a WHERE a.user_id=u.id)) IS TRUE`;

async function closeJobs(db: PoolClient, match: "order_id" | "rider_id" | "id", id: string, state: "withdrawn" | "completed" | "declined") {
  await db.query(`
    WITH closed AS (
      UPDATE rider_jobs SET state=$2, ended_at=clock_timestamp()
      WHERE ${match}=$1 AND state IN ('offered','accepted') RETURNING rider_id
    )
    UPDATE dispatch_riders SET available_since=clock_timestamp()
    WHERE id IN (SELECT rider_id FROM closed)
  `, [id, state]);
}

export async function expireOffers(db: PoolClient) {
  await db.query(`
    WITH expired AS (
      UPDATE rider_jobs j SET state='expired', ended_at=clock_timestamp()
      FROM dispatch_riders r WHERE r.id=j.rider_id AND j.state='offered'
        AND (j.expires_at <= clock_timestamp() OR (${online}) IS NOT TRUE)
      RETURNING j.rider_id
    )
    UPDATE dispatch_riders SET available_since=clock_timestamp()
    WHERE id IN (SELECT rider_id FROM expired)
  `);
}

export async function refreshDispatch(db: PoolClient) {
  await expireOffers(db);
  if (!await clientPilotEnabled(db)) return;
  while (true) {
    const result = await db.query(`
      INSERT INTO rider_jobs (order_id,rider_id,rider_name,round,state,expires_at)
      SELECT q.order_id,r.id,r.name,q.round,'offered',clock_timestamp() + interval '60 seconds'
      FROM dispatch_queue q JOIN orders o ON o.id=q.order_id
      CROSS JOIN dispatch_riders r
      WHERE q.waiting AND o.status='order_received' AND ${free}
        AND NOT EXISTS (SELECT 1 FROM rider_jobs j WHERE j.order_id=q.order_id AND j.state IN ('offered','accepted'))
        AND NOT EXISTS (SELECT 1 FROM rider_jobs j WHERE j.order_id=q.order_id AND j.round=q.round AND j.rider_id=r.id)
      ORDER BY o.created_at,q.queued_at,q.order_id,r.available_since,r.id LIMIT 1
    `);
    if (!result.rowCount) return;
  }
}

export function freeRiders() {
  return getDatabase().query<{id:string;name:string}>(`
    SELECT r.id,r.name FROM dispatch_riders r WHERE ${free} ORDER BY r.name
  `);
}

export function roster() {
  return getDatabase().query<{
    id:string; name:string; email:string; enabled:boolean; registered:boolean; invite_active:boolean;
    order_id:string|null; order_code:string|null; availability:string;
  }>(`
    SELECT r.id,r.name,r.email,r.enabled,r.user_id IS NOT NULL AS registered,
      r.invite_expires_at > clock_timestamp() AS invite_active,o.id AS order_id,o.order_code,
      CASE WHEN j.state='accepted' THEN 'On a job' WHEN j.state='offered' THEN 'Offer pending'
        WHEN ${online} THEN 'Available' ELSE 'Offline' END AS availability
    FROM dispatch_riders r
    LEFT JOIN rider_jobs j ON j.rider_id=r.id AND (
      j.state='accepted' OR (j.state='offered' AND j.expires_at > clock_timestamp() AND ${online}))
    LEFT JOIN orders o ON o.id=j.order_id ORDER BY r.name
  `);
}

export function orderDispatch(id: string) {
  return getDatabase().query<{client:boolean;waiting:boolean|null;state:string|null;rider_name:string|null}>(`
    SELECT ${clientBooking} AS client,
      q.waiting,j.state,j.rider_name
    FROM orders o LEFT JOIN rider_requests b ON b.order_id=o.id LEFT JOIN "user" u ON u.id=b.user_id
    LEFT JOIN dispatch_queue q ON q.order_id=o.id
    LEFT JOIN rider_jobs j ON j.order_id=o.id AND (
      j.state='accepted' OR (j.state='offered' AND j.expires_at > clock_timestamp() AND EXISTS (
        SELECT 1 FROM dispatch_riders r WHERE r.id=j.rider_id AND ${online})))
    WHERE o.id=$1
  `,[id]);
}

async function recordAssignment(db: PoolClient, order: string, name: string) {
  const result = await db.query(`WITH changed AS (
    UPDATE orders SET status='rider_assigned', rider_name=$2
    WHERE id=$1 AND status='order_received' RETURNING id
  ) INSERT INTO status_updates(order_id,status) SELECT id,'rider_assigned' FROM changed`,[order,name]);
  if (!result.rowCount) {
    await db.query("UPDATE orders SET rider_name=$2 WHERE id=$1 AND status='rider_assigned'",[order,name]);
  }
  await db.query("UPDATE dispatch_queue SET waiting=false WHERE order_id=$1",[order]);
}

export async function manageDispatch(db: PoolClient, id: string, command: string, riderId: string, confirmedFee: number | null) {
  await expireOffers(db);
  const {rows:[order]} = await db.query<{status:OrderStatus; fee:number|null; client:boolean; waiting:boolean|null; live:string|null; test_paid:boolean}>(`
    SELECT o.status,b.agreed_fee AS fee,${clientBooking} AS client,
      q.waiting,j.state AS live,
      EXISTS (SELECT 1 FROM parcel_checkouts c WHERE c.booking_id=b.id) AS test_paid
    FROM orders o LEFT JOIN rider_requests b ON b.order_id=o.id AND b.status='accepted'
    LEFT JOIN "user" u ON u.id=b.user_id LEFT JOIN dispatch_queue q ON q.order_id=o.id
    LEFT JOIN rider_jobs j ON j.order_id=o.id AND j.state IN ('offered','accepted')
    WHERE o.id=$1
  `,[id]);
  if (!order || !["order_received","rider_assigned"].includes(order.status)) return "This order can no longer be dispatched.";
  if (process.env.VERCEL_ENV === "production" && order.test_paid && command !== "withdraw") {
    return "Paystack test bookings are excluded from rider dispatch.";
  }
  const feeConfirmed = order.fee !== null && order.fee === confirmedFee;
  if (command === "withdraw") {
    if (order.status !== "order_received" || !order.waiting) return "This order is no longer waiting for dispatch.";
    await closeJobs(db,"order_id",id,"withdrawn");
    await db.query("UPDATE dispatch_queue SET waiting=false WHERE order_id=$1",[id]);
  } else if (command === "assign") {
    if (order.fee !== null && order.status === "order_received" && !order.waiting && !feeConfirmed) return "Confirm the current delivery fee before assigning a rider.";
    const {rows:[rider]} = await db.query<{name:string}>(`SELECT r.name FROM dispatch_riders r WHERE r.id=$1 AND ${free}`,[riderId]);
    if (!rider) return "That rider is no longer available. Refresh and choose another rider.";
    if (order.status === "rider_assigned" && !order.live) {
      await db.query(`
        UPDATE status_updates s SET note=concat_ws(chr(10),NULLIF(s.note,''),'Previous rider: ' || o.rider_name)
        FROM orders o WHERE o.id=$1 AND o.rider_name IS NOT NULL AND s.id=(
          SELECT id FROM status_updates WHERE order_id=o.id AND status='rider_assigned'
          ORDER BY created_at DESC,id DESC LIMIT 1
        )
      `,[id]);
    }
    await closeJobs(db,"order_id",id,"withdrawn");
    await db.query("INSERT INTO rider_jobs(order_id,rider_id,rider_name,state) VALUES ($1,$2,$3,'accepted')",[id,riderId,rider.name]);
    await recordAssignment(db,id,rider.name);
  } else {
    if (!await clientPilotEnabled(db) || !order.client || order.status !== "order_received" || order.live === "accepted") {
      return "Automatic dispatch is available only for eligible client bookings while the pilot is enabled.";
    }
    if (command === "ready") {
      if (!feeConfirmed || order.waiting !== null) return "Confirm the current delivery fee before clearing this booking.";
      await db.query("INSERT INTO dispatch_queue(order_id) VALUES ($1)",[id]);
    } else if (command === "retry") {
      if (order.waiting === null || (!order.waiting && !feeConfirmed)) return "Confirm the current delivery fee before restarting dispatch.";
      await closeJobs(db,"order_id",id,"withdrawn");
      await db.query("UPDATE dispatch_queue SET waiting=true, round=round+1, queued_at=clock_timestamp() WHERE order_id=$1",[id]);
    } else return "Choose a dispatch action.";
  }
  await refreshDispatch(db);
  return "";
}

export async function saveDispatchStatus(db: PoolClient, id: string, previous: OrderStatus, next: OrderStatus, note?: string, name?: string) {
  if (next === "delivered") return false;
  if (!nextStatuses[previous].includes(next)) return false;
  const result = await db.query(`WITH changed AS (
    UPDATE orders SET status=$3,rider_name=CASE WHEN EXISTS (
      SELECT 1 FROM rider_jobs WHERE order_id=$1 AND state='accepted'
    ) THEN rider_name ELSE COALESCE($5,rider_name) END
    WHERE id=$1 AND status=$2 AND NOT ($6::boolean AND EXISTS (
      SELECT 1 FROM rider_requests b JOIN parcel_checkouts c ON c.booking_id=b.id WHERE b.order_id=$1
    )) RETURNING id,status
  ) INSERT INTO status_updates(order_id,status,note) SELECT id,status,$4 FROM changed`,
  [id,previous,next,note || null,name || null,process.env.VERCEL_ENV === "production"]);
  if (!result.rowCount) return false;
  if (next === "failed" || (next === "rider_assigned" && previous === "order_received")) {
    await closeJobs(db,"order_id",id,next === "rider_assigned" ? "withdrawn" : "completed");
    await db.query("UPDATE dispatch_queue SET waiting=false WHERE order_id=$1",[id]);
    await refreshDispatch(db);
  }
  return true;
}

export async function completeDeliveryWithProof(db: PoolClient, options: {
  orderId: string;
  previous: OrderStatus;
  actorUserId: string;
  proof: DeliveryProofInput;
  note?: string;
  riderName?: string;
  riderJob?: { id: string; riderId: string };
}) {
  const { orderId, previous, actorUserId, proof, note, riderName, riderJob } = options;
  if (!nextStatuses[previous].includes("delivered")) return false;
  const { rows: [order] } = await db.query<{ status: OrderStatus; test_paid: boolean }>(`
    SELECT o.status, EXISTS (
      SELECT 1 FROM rider_requests r JOIN parcel_checkouts c ON c.booking_id=r.id WHERE r.order_id=o.id
    ) AS test_paid
    FROM orders o WHERE o.id=$1 FOR UPDATE
  `, [orderId]);
  if (!order) return false;

  if (riderJob) {
    const { rows: [job] } = await db.query<{ state: string }>(`
      SELECT state FROM rider_jobs WHERE id=$1 AND order_id=$2 AND rider_id=$3 FOR UPDATE
    `, [riderJob.id, orderId, riderJob.riderId]);
    if (!job) return false;
    if (order.status === "delivered" && job.state === "completed") {
      const { rowCount } = await db.query(`SELECT 1 FROM delivery_proofs WHERE order_id=$1 AND recorded_by=$2`, [orderId, actorUserId]);
      return rowCount === 1;
    }
    if (job.state !== "accepted") return false;
  }

  if (order.status !== previous || (process.env.VERCEL_ENV === "production" && order.test_paid)) return false;
  const { rowCount: inserted } = await db.query(`
    INSERT INTO delivery_proofs (order_id, method, media_type, image_data, recipient_name, recorded_by)
    VALUES ($1, $2, $3, $4, $5, $6)
    ON CONFLICT (order_id) DO NOTHING
  `, [orderId, proof.method, proof.mediaType, proof.image, proof.recipientName, actorUserId]);
  if (inserted !== 1) return false;

  const { rowCount: changed } = await db.query(`
    WITH updated AS (
      UPDATE orders SET status='delivered', rider_name=CASE WHEN EXISTS (
        SELECT 1 FROM rider_jobs WHERE order_id=$1 AND state='accepted'
      ) THEN rider_name ELSE COALESCE($3,rider_name) END
      WHERE id=$1 AND status=$2 RETURNING id,status
    ) INSERT INTO status_updates(order_id,status,note)
      SELECT id,status,$4 FROM updated
  `, [orderId, previous, riderName || null, note || null]);
  if (changed !== 1) throw new Error("Delivery changed while proof was being saved");
  await closeJobs(db, "order_id", orderId, "completed");
  await db.query("UPDATE dispatch_queue SET waiting=false WHERE order_id=$1", [orderId]);
  await refreshDispatch(db);
  return true;
}

export async function completePickupWithProof(db: PoolClient, options: {
  orderId: string;
  actorUserId: string;
  photo: PrivatePhoto;
  note?: string;
  riderName?: string;
  riderJob?: { id: string; riderId: string };
}) {
  const { orderId, actorUserId, photo, note, riderName, riderJob } = options;
  const { rows: [order] } = await db.query<{ status: OrderStatus }>(
    "SELECT status FROM orders WHERE id=$1 FOR UPDATE", [orderId],
  );
  if (!order) return false;

  if (riderJob) {
    const { rows: [job] } = await db.query<{ state: string }>(`
      SELECT state FROM rider_jobs WHERE id=$1 AND order_id=$2 AND rider_id=$3 FOR UPDATE
    `, [riderJob.id, orderId, riderJob.riderId]);
    if (!job || job.state !== "accepted") return false;
  }
  if (order.status === "picked_up") {
    const { rowCount } = await db.query(`SELECT 1 FROM pickup_photo_proofs WHERE order_id=$1 AND recorded_by=$2`, [orderId, actorUserId]);
    return rowCount === 1;
  }
  if (order.status !== "rider_assigned" || !nextStatuses.rider_assigned.includes("picked_up")) return false;

  const { rowCount: inserted } = await db.query(`
    INSERT INTO pickup_photo_proofs (order_id,media_type,image_data,recorded_by)
    VALUES ($1,$2,$3,$4) ON CONFLICT (order_id) DO NOTHING
  `, [orderId, photo.mediaType, photo.image, actorUserId]);
  if (inserted !== 1) return false;
  const { rowCount: changed } = await db.query(`
    WITH updated AS (
      UPDATE orders SET status='picked_up', rider_name=CASE WHEN EXISTS (
        SELECT 1 FROM rider_jobs WHERE order_id=$1 AND state='accepted'
      ) THEN rider_name ELSE COALESCE($2,rider_name) END
      WHERE id=$1 AND status='rider_assigned' RETURNING id,status
    ) INSERT INTO status_updates(order_id,status,note)
      SELECT id,status,$3 FROM updated
  `, [orderId, riderName || null, note || null]);
  if (changed !== 1) throw new Error("Pickup changed while proof was being saved");
  return true;
}

export type RiderJob = {
  id:string; order_code:string; state:"offered"|"accepted"; expires_at:Date|null; status:OrderStatus;
  pickup_area:string; dropoff_area:string; pickup:DispatchAddress|null; dropoff:DispatchAddress|null;
  recipient:string|null; parcel:string|null;
};

export type RiderStats = {
  today: { completed: number; declined: number };
  week: { completed: number; declined: number };
  allTime: { completed: number; declined: number };
};

export async function readRiderStats(db: PoolClient | ReturnType<typeof getDatabase>, riderId: string): Promise<RiderStats> {
  const { rows: [row] } = await db.query<{
    today_completed: number; today_declined: number;
    week_completed: number; week_declined: number;
    all_completed: number; all_declined: number;
  }>(`
    SELECT
      count(*) FILTER (WHERE state='completed' AND timezone('Africa/Lagos',ended_at)::date=timezone('Africa/Lagos',now())::date)::int AS today_completed,
      count(*) FILTER (WHERE state='declined' AND timezone('Africa/Lagos',ended_at)::date=timezone('Africa/Lagos',now())::date)::int AS today_declined,
      count(*) FILTER (WHERE state='completed' AND date_trunc('week',timezone('Africa/Lagos',ended_at))=date_trunc('week',timezone('Africa/Lagos',now())))::int AS week_completed,
      count(*) FILTER (WHERE state='declined' AND date_trunc('week',timezone('Africa/Lagos',ended_at))=date_trunc('week',timezone('Africa/Lagos',now())))::int AS week_declined,
      count(*) FILTER (WHERE state='completed')::int AS all_completed,
      count(*) FILTER (WHERE state='declined')::int AS all_declined
    FROM rider_jobs WHERE rider_id=$1
  `, [riderId]);
  return {
    today: { completed: row.today_completed, declined: row.today_declined },
    week: { completed: row.week_completed, declined: row.week_declined },
    allTime: { completed: row.all_completed, declined: row.all_declined },
  };
}

export function readRider(db: PoolClient | ReturnType<typeof getDatabase>, userId: string) {
  return db.query<{id:string; name:string; online:boolean}>(`SELECT r.id,r.name,(${online}) IS TRUE AS online
    FROM dispatch_riders r WHERE r.user_id=$1 AND r.enabled`,[userId]);
}

export function readRiderJob(db: PoolClient | ReturnType<typeof getDatabase>, riderId: string) {
  return db.query<RiderJob>(`
    SELECT j.id,o.order_code,j.state,j.expires_at,o.status,o.pickup_address->>'area' AS pickup_area,
      o.dropoff_address->>'area' AS dropoff_area,
      CASE WHEN j.state='accepted' THEN o.pickup_address END AS pickup,
      CASE WHEN j.state='accepted' THEN o.dropoff_address END AS dropoff,
      CASE WHEN j.state='accepted' THEN b.recipient END AS recipient,
      CASE WHEN j.state='accepted' THEN b.parcel END AS parcel
    FROM rider_jobs j JOIN orders o ON o.id=j.order_id JOIN dispatch_riders r ON r.id=j.rider_id
    LEFT JOIN rider_requests b ON b.order_id=o.id
    WHERE j.rider_id=$1 AND r.enabled AND (j.state='accepted' OR
      (j.state='offered' AND j.expires_at > clock_timestamp() AND ${online}))
  `,[riderId]);
}

export async function checkIn(db: PoolClient, id: string, onlineNow?: boolean) {
  await expireOffers(db);
  await db.query(`UPDATE dispatch_riders SET online=COALESCE($2,online),
    available_since=CASE WHEN (COALESCE($2,online)) AND
      (NOT online OR heartbeat_at IS NULL OR heartbeat_at <= clock_timestamp() - interval '90 seconds')
      THEN clock_timestamp() ELSE available_since END, heartbeat_at=clock_timestamp()
    WHERE id=$1 AND enabled`,[id,onlineNow ?? null]);
  await refreshDispatch(db);
}

export async function changeRiderJob(db: PoolClient, riderId: string, jobId: string, command: string) {
  await expireOffers(db);
  const {rows:[job]}=await db.query<{order_id:string;state:string;rider_name:string;status:OrderStatus}>(`
    SELECT j.order_id,j.state,j.rider_name,o.status FROM rider_jobs j JOIN orders o ON o.id=j.order_id
    WHERE j.id=$1 AND j.rider_id=$2 AND j.state IN ('accepted','offered')`,[jobId,riderId]);
  if (!job) {
    await refreshDispatch(db);
    return false;
  }
  if (job.state === "offered") {
    if (command === "decline") await closeJobs(db,"id",jobId,"declined");
    else if (command === "accept" && job.status === "order_received" && await clientPilotEnabled(db)) {
      const accepted = await db.query(`UPDATE rider_jobs SET state='accepted',expires_at=NULL
        WHERE id=$1 AND expires_at > clock_timestamp()`,[jobId]);
      if (!accepted.rowCount) {
        await refreshDispatch(db);
        return false;
      }
      await recordAssignment(db,job.order_id,job.rider_name);
    } else return false;
    await refreshDispatch(db);
    return true;
  }
  return ["picked_up","on_the_way"].includes(command) &&
    await saveDispatchStatus(db,job.order_id,job.status,command as OrderStatus);
}
