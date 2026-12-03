"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDatabase } from "@/lib/db";
import { addressSchema } from "@/lib/dispatch";
import { withBookingTransaction } from "@/lib/book-parcel";
import { getVendorApplication, requireVendorAccount } from "@/lib/vendor-account";

export type VendorPickupActionState = { message?: string };

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
};

const addressFields = ["area", "otherArea", "street", "landmark", "landmarkDescription", "phone", "locationPin"] as const;

function parseAddress(form: FormData, prefix: string) {
  return addressSchema.safeParse(Object.fromEntries(addressFields.map(field => [field,
    text(form, `${prefix}.${field}`),
  ])));
}

async function requireApprovedVendor() {
  const user = await requireVendorAccount();
  const application = await getVendorApplication(user.id);
  if (application?.status !== "approved") redirect("/vendors/account");
  return user;
}

const timeValue = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Choose a valid pickup time.");
const validWindow = (start: string, end: string) => {
  const a = timeValue.safeParse(start), b = timeValue.safeParse(end);
  return a.success && b.success && start < end;
};

export async function saveVendorSchedule(
  scheduleId: string | null,
  _state: VendorPickupActionState,
  form: FormData,
): Promise<VendorPickupActionState> {
  const user = await requireApprovedVendor();
  if (scheduleId !== null && !z.uuid().safeParse(scheduleId).success) return { message: "This schedule link is invalid." };
  const weekdayValues = form.getAll("weekday").filter((value): value is string => typeof value === "string");
  const weekdayNumbers = weekdayValues.map(Number);
  if (!weekdayNumbers.length || weekdayNumbers.some(day => !Number.isInteger(day) || day < 1 || day > 7) ||
      new Set(weekdayNumbers).size !== weekdayNumbers.length) {
    return { message: "Choose at least one weekday." };
  }
  const pickupWindowStart = text(form, "pickupWindowStart");
  const pickupWindowEnd = text(form, "pickupWindowEnd");
  if (!validWindow(pickupWindowStart, pickupWindowEnd)) return { message: "Choose a pickup window where the end is after the start." };
  const address = parseAddress(form, "pickup");
  if (!address.success) return { message: "Check the pickup address and contact details." };

  try {
    const database = getDatabase();
    if (scheduleId) {
      const updated = await withBookingTransaction(async db => {
        const result = await db.query(`
          UPDATE vendor_pickup_schedules s SET weekday_numbers=$3::smallint[],
            pickup_window_start=$4::time,pickup_window_end=$5::time,pickup_address=$6::jsonb,
            status='pending',reviewed_by=NULL,reviewed_at=NULL
          FROM vendors v WHERE s.id=$1 AND v.id=s.vendor_id AND v.account_user_id=$2 AND v.status='approved'
            AND s.status IN ('pending','active','declined') RETURNING s.id
        `, [scheduleId, user.id, weekdayNumbers, pickupWindowStart, pickupWindowEnd, address.data]);
        if (!result.rowCount) return false;
        await db.query("UPDATE vendor_pickup_runs SET status='cancelled' WHERE schedule_id=$1 AND status='pending'", [scheduleId]);
        return true;
      });
      if (!updated) return { message: "This schedule can no longer be edited. Refresh and try again." };
    } else {
      const id = randomUUID();
      const inserted = await withBookingTransaction(async db => {
        const { rows: [vendor] } = await db.query<{ id: string }>(
          "SELECT id FROM vendors WHERE account_user_id=$1 AND status='approved' FOR UPDATE", [user.id],
        );
        if (!vendor) return false;
        await db.query(`
          INSERT INTO vendor_pickup_schedules
            (id,vendor_id,requested_by,weekday_numbers,pickup_window_start,pickup_window_end,pickup_address)
          VALUES ($1,$2,$3,$4::smallint[],$5::time,$6::time,$7::jsonb)
        `, [id, vendor.id, user.id, weekdayNumbers, pickupWindowStart, pickupWindowEnd, address.data]);
        return true;
      });
      if (!inserted) return { message: "Your vendor account is not approved for recurring pickups." };
    }
  } catch {
    return { message: "The schedule request couldn’t be saved. Please try again." };
  }
  revalidatePath("/vendors/account");
  revalidatePath("/vendors/pickups");
  revalidatePath("/owner/vendor-pickups");
  redirect("/vendors/pickups");
}

export async function cancelVendorSchedule(scheduleId: string, _state: VendorPickupActionState): Promise<VendorPickupActionState> {
  const user = await requireApprovedVendor();
  if (!z.uuid().safeParse(scheduleId).success) return { message: "This schedule link is invalid." };
  try {
    const cancelled = await withBookingTransaction(async db => {
      const result = await db.query(`
        UPDATE vendor_pickup_schedules s SET status='cancelled'
        FROM vendors v WHERE s.id=$1 AND v.id=s.vendor_id AND v.account_user_id=$2 AND v.status='approved'
          AND s.status IN ('pending','active','declined') RETURNING s.id
      `, [scheduleId, user.id]);
      if (!result.rowCount) return false;
      await db.query(`UPDATE vendor_pickup_runs SET status='cancelled'
        WHERE schedule_id=$1 AND status='pending'`, [scheduleId]);
      return true;
    });
    if (!cancelled) return { message: "This schedule has already been cancelled." };
  } catch {
    return { message: "The schedule couldn’t be cancelled. Please try again." };
  }
  revalidatePath("/vendors/pickups");
  revalidatePath("/owner/vendor-pickups");
  redirect("/vendors/pickups");
}

function lagosDate(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(date);
}

function dateWeekday(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) return null;
  const weekday = date.getUTCDay();
  return weekday === 0 ? 7 : weekday;
}

export async function requestVendorPickupRun(
  scheduleId: string,
  _state: VendorPickupActionState,
  form: FormData,
): Promise<VendorPickupActionState> {
  const user = await requireApprovedVendor();
  if (!z.uuid().safeParse(scheduleId).success) return { message: "This schedule link is invalid." };
  const scheduledFor = text(form, "scheduledFor");
  const weekday = dateWeekday(scheduledFor);
  if (!weekday || scheduledFor < lagosDate()) return { message: "Choose a valid pickup date today or later." };
  const pickupWindowStart = text(form, "pickupWindowStart");
  const pickupWindowEnd = text(form, "pickupWindowEnd");
  if (!validWindow(pickupWindowStart, pickupWindowEnd)) return { message: "Choose a pickup window where the end is after the start." };
  if (scheduledFor === lagosDate()) {
    const now = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date());
    if (pickupWindowStart <= now) return { message: "Choose a future pickup window." };
  }
  const expected = z.coerce.number().int().min(1).max(1000).safeParse(text(form, "expectedDeliveries"));
  if (!expected.success) return { message: "Enter an expected delivery count from 1 to 1,000." };
  const address = parseAddress(form, "pickup");
  if (!address.success) return { message: "Check the pickup address and contact details." };

  try {
    const id = randomUUID();
    const created = await withBookingTransaction(async db => {
      const { rows: [schedule] } = await db.query<{ vendor_id: string; weekday_numbers: number[]; status: string }>(`
        SELECT s.vendor_id,s.weekday_numbers,s.status FROM vendor_pickup_schedules s
        JOIN vendors v ON v.id=s.vendor_id WHERE s.id=$1 AND v.account_user_id=$2 AND v.status='approved' FOR UPDATE OF s,v
      `, [scheduleId, user.id]);
      if (!schedule || schedule.status !== "active" || !schedule.weekday_numbers.includes(weekday)) return false;
      await db.query(`
        INSERT INTO vendor_pickup_runs
          (id,schedule_id,vendor_id,requested_by,scheduled_for,pickup_window_start,
           pickup_window_end,pickup_address,expected_deliveries)
        VALUES ($1,$2,$3,$4,$5::date,$6::time,$7::time,$8::jsonb,$9)
      `, [id, scheduleId, schedule.vendor_id, user.id, scheduledFor, pickupWindowStart,
        pickupWindowEnd, address.data, expected.data]);
      return true;
    });
    if (!created) return { message: "This schedule isn’t active for the chosen day. Refresh and try again." };
    revalidatePath("/owner/vendor-pickups");
    revalidatePath("/vendors/pickups");
    redirect(`/vendors/pickups/runs/${id}`);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    return { message: "A run for this schedule and date may already exist, or the request couldn’t be saved." };
  }
}
