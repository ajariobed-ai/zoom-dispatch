"use server";

import { completeDeliveryWithProof, completePickupWithProof, saveDispatchStatus, withDispatch } from "@/lib/rider-dispatch";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireOwner } from "@/lib/auth";
import { parseDeliveryProof, parsePrivatePhoto } from "@/lib/delivery-proof";
import { getDatabase } from "@/lib/db";
import { addressSchema, nextStatuses, orderStatuses } from "@/lib/dispatch";

export type OwnerActionState = { message?: string; errors?: Record<string, string> };

const dataText = (form: FormData, field: string) => {
  const value = form.get(field);
  return typeof value === "string" ? value : "";
};

const vendorReview = z.object({ id: z.uuid(), decision: z.enum(["approved", "rejected"]) });

export async function reviewVendor(vendorId: string, _state: OwnerActionState, form: FormData): Promise<OwnerActionState> {
  await requireOwner();
  const result = vendorReview.safeParse({ id: vendorId, decision: dataText(form, "decision") });
  if (!result.success) return { message: "Choose whether to approve or reject the vendor." };
  try {
    const updated = await getDatabase().query(
      "UPDATE vendors SET status = $2 WHERE id = $1 AND status = 'new'",
      [result.data.id, result.data.decision],
    );
    revalidatePath("/owner");
    revalidatePath("/owner/vendors");
    revalidatePath("/owner/orders/new");
    return updated.rowCount === 1 ? {} : { message: "This application has already been reviewed." };
  } catch {
    return { message: "The vendor decision couldn’t be saved. Please try again." };
  }
}

const addressFields = ["area", "otherArea", "street", "landmark", "landmarkDescription", "phone", "locationPin"] as const;
const readAddress = (form: FormData, prefix: string) =>
  Object.fromEntries(addressFields.map((field) => [field, dataText(form, `${prefix}.${field}`)]));

const newOrderSchema = z.object({
  id: z.uuid(),
  vendorId: z.union([z.uuid(), z.literal("")], { error: "Choose an approved vendor or leave this blank." }),
  riderName: z.string().trim().max(100, "Use 100 characters or fewer."),
  pickup: addressSchema,
  dropoff: addressSchema,
});

export async function createOrder(id: string, _state: OwnerActionState, form: FormData): Promise<OwnerActionState> {
  await requireOwner();
  const result = newOrderSchema.safeParse({
    id,
    vendorId: dataText(form, "vendorId"),
    riderName: dataText(form, "riderName"),
    pickup: readAddress(form, "pickup"),
    dropoff: readAddress(form, "dropoff"),
  });
  if (!result.success) {
    return {
      message: "Check the order details below.",
      errors: Object.fromEntries(result.error.issues.map(({ path, message }) => [path.join("."), message])),
    };
  }

  const order = result.data;
  try {
    const database = getDatabase();
    const code = `ZD-${randomBytes(10).toString("hex").toUpperCase()}`;
    const created = await database.query(`
      WITH saved AS (
        INSERT INTO orders (id, order_code, vendor_id, pickup_address, dropoff_address, rider_name)
        SELECT $1::uuid, $2, $3::uuid, $4::jsonb, $5::jsonb, $6
        WHERE $3::uuid IS NULL OR EXISTS (SELECT 1 FROM vendors WHERE id = $3::uuid AND status = 'approved')
        ON CONFLICT (id) DO NOTHING
        RETURNING id, status
      )
      INSERT INTO status_updates (order_id, status) SELECT id, status FROM saved
    `, [order.id, code, order.vendorId || null, order.pickup, order.dropoff, order.riderName || null]);
    if (created.rowCount !== 1) {
      const existing = await database.query("SELECT 1 FROM orders WHERE id = $1", [order.id]);
      if (!existing.rowCount) {
        return { message: "Choose an approved vendor or leave the vendor field blank." };
      }
    }
  } catch {
    return { message: "The order couldn’t be saved. Please try again." };
  }
  revalidatePath("/owner");
  revalidatePath("/owner/orders");
  redirect(`/owner/orders/${order.id}`);
}

const statusChange = z.object({
  id: z.uuid(),
  previous: z.enum(orderStatuses),
  next: z.enum(orderStatuses),
  riderName: z.string().trim().max(100),
  note: z.string().trim().max(500),
});

export async function updateOrderStatus(
  id: string,
  previous: string,
  _state: OwnerActionState,
  form: FormData,
): Promise<OwnerActionState> {
  const owner = await requireOwner();
  const result = statusChange.safeParse({
    id, previous, next: dataText(form, "status"), note: dataText(form, "note"), riderName: dataText(form, "riderName"),
  });
  if (!result.success || !nextStatuses[result.data.previous].includes(result.data.next)) {
    return { message: "Choose a valid next stage and keep the note under 500 characters." };
  }
  const { next, note, riderName } = result.data;
  let proof = null;
  let pickupPhoto = null;
  if (next === "delivered") {
    const parsed = await parseDeliveryProof(form);
    if (!parsed.proof) return { message: parsed.error ?? "Add delivery proof before marking this order delivered." };
    proof = parsed.proof;
  }
  if (next === "picked_up") {
    const parsed = await parsePrivatePhoto(form);
    if (!parsed.photo) return { message: parsed.error ?? "Add a pickup photo before marking this order picked up." };
    pickupPhoto = parsed.photo;
  }
  try {
    const updated = await withDispatch(async db => {
      if (next === "rider_assigned") {
        const { rows: [guard] } = await db.query(`
          SELECT EXISTS (SELECT 1 FROM dispatch_queue WHERE order_id=$1 AND waiting) AS queued,
            EXISTS (SELECT 1 FROM dispatch_riders WHERE lower(name)=lower($2)) AS roster
        `,[id,riderName]);
        if (guard.queued || guard.roster) return null;
      }
      if (next === "delivered" && proof) {
        return completeDeliveryWithProof(db, {
          orderId: id,
          previous: result.data.previous,
          actorUserId: owner.id,
          proof,
          note,
          riderName,
        });
      }
      if (next === "picked_up" && pickupPhoto) {
        return completePickupWithProof(db, { orderId: id, actorUserId: owner.id, photo: pickupPhoto, note, riderName });
      }
      return saveDispatchStatus(db,id,result.data.previous,next,note,riderName);
    });
    if (updated === null) return { message: "Use Rider dispatch to manage roster assignments and pending offers." };
    revalidatePath("/owner");
    revalidatePath("/owner/orders");
    revalidatePath(`/owner/orders/${id}`);
    if (updated && (next === "picked_up" || next === "delivered")) {
      const { rows: [order] } = await getDatabase().query<{ order_code: string }>("SELECT order_code FROM orders WHERE id=$1", [id]);
      if (order) {
        revalidatePath(`/deliveries/${order.order_code}`);
        revalidatePath(`/vendors/orders/${order.order_code}`);
      }
    }
    return updated ? {} : { message: "The order has changed. Check the current stage and try again." };
  } catch {
    return { message: "The order status couldn’t be saved. Please try again." };
  }
}
