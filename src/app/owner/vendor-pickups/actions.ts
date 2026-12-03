"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireOwner } from "@/lib/auth";
import { getDatabase } from "@/lib/db";

const idSchema = z.uuid();

export async function reviewVendorSchedule(scheduleId: string, decision: "approve" | "decline") {
  const owner = await requireOwner();
  if (!idSchema.safeParse(scheduleId).success || !["approve","decline"].includes(decision)) return;
  const result = await getDatabase().query(`
    UPDATE vendor_pickup_schedules s SET status=$2,reviewed_by=$3,reviewed_at=clock_timestamp()
    FROM vendors v WHERE s.id=$1 AND v.id=s.vendor_id AND s.status='pending'
      AND ($2='declined' OR v.status='approved')
  `, [scheduleId, decision === "approve" ? "active" : "declined", owner.id]);
  if (!result.rowCount) return;
  revalidatePath("/owner/vendor-pickups");
  revalidatePath("/vendors/pickups");
}

export async function reviewVendorPickupRun(runId: string, decision: "confirm" | "decline") {
  const owner = await requireOwner();
  if (!idSchema.safeParse(runId).success || !["confirm","decline"].includes(decision)) return;
  const result = await getDatabase().query(`
    UPDATE vendor_pickup_runs r SET status=$2,reviewed_by=$3,reviewed_at=clock_timestamp()
    FROM vendor_pickup_schedules s JOIN vendors v ON v.id=s.vendor_id
    WHERE r.id=$1 AND r.schedule_id=s.id AND s.status='active' AND r.status='pending'
      AND ($2='declined' OR v.status='approved')
  `, [runId, decision === "confirm" ? "confirmed" : "declined", owner.id]);
  if (!result.rowCount) return;
  revalidatePath("/owner/vendor-pickups");
  revalidatePath("/vendors/pickups");
}
