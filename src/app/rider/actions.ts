"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getUser } from "@/lib/auth";
import { parseDeliveryProof, parsePrivatePhoto } from "@/lib/delivery-proof";
import { activateRider } from "@/lib/rider-invitations";
import { changeRiderJob, checkIn, completeDeliveryWithProof, completePickupWithProof, readRider, withDispatch } from "@/lib/rider-dispatch";

const readOnlyPreview = process.env.NODE_ENV !== "production" && process.env.RIDER_READ_ONLY_PREVIEW === "1";

export async function finishInvite(_message: string, form: FormData) {
  if (readOnlyPreview) return "Rider invitations are disabled in the read-only preview.";
  let message;
  try {
    message = await activateRider(String(form.get("token") ?? ""), String(form.get("password") ?? ""));
  } catch {
    return "Rider setup is temporarily unavailable. Please try again.";
  }
  if (message) return message;
  redirect("/rider/login");
}

export async function updateRider(command: unknown, jobId?: unknown) {
  if (readOnlyPreview) return { error: "Rider actions are disabled in the read-only preview." };
  const user = await getUser();
  if (!user) return { error: "Sign in to continue." };
  const action = z.enum(["heartbeat","online","offline","decline","accept","on_the_way"]).safeParse(command);
  if (!action.success) return { error: "Choose a rider action." };
  try {
    return await withDispatch(async db => {
      const {rows:[rider]} = await readRider(db,user.id);
      if (!rider) return { error: "Rider access is unavailable." };
      if (["heartbeat","online","offline"].includes(action.data)) {
        await checkIn(db,rider.id,action.data === "heartbeat" ? undefined : action.data === "online");
        return {};
      }
      if (!z.uuid().safeParse(jobId).success || typeof jobId !== "string") return { error: "Choose your current job." };
      const saved = await changeRiderJob(db,rider.id,jobId,action.data);
      return saved ? {} : { error: "This job or offer has changed. Check the latest details." };
    });
  } catch {
    return { error: "Dispatch is temporarily unavailable. Try again." };
  }
}

export async function completeRiderDelivery(jobId: string, form: FormData) {
  if (readOnlyPreview) return { error: "Proof submissions are disabled in the read-only preview." };
  const user = await getUser();
  if (!user) return { error: "Sign in to continue." };
  if (!z.uuid().safeParse(jobId).success) return { error: "Choose your current job." };
  try {
    const current = await withDispatch(async db => {
      const { rows: [rider] } = await readRider(db, user.id);
      if (!rider) return null;
      const { rows: [job] } = await db.query<{ order_id: string; order_code: string; status: string; state: string }>(`
        SELECT j.order_id,o.order_code,o.status,j.state FROM rider_jobs j JOIN orders o ON o.id=j.order_id
        WHERE j.id=$1 AND j.rider_id=$2 AND j.state IN ('accepted','completed')
      `, [jobId, rider.id]);
      return job?.status === "on_the_way" || (job?.status === "delivered" && job.state === "completed")
        ? { riderId: rider.id, ...job } : null;
    });
    if (!current) return { error: "This is not your active delivery. Check the latest job details." };
    const parsed = await parseDeliveryProof(form);
    if (!parsed.proof) return { error: parsed.error ?? "Add delivery proof to continue." };
    const saved = await withDispatch(async db => {
      const { rows: [rider] } = await readRider(db, user.id);
      if (!rider || rider.id !== current.riderId) return false;
      return completeDeliveryWithProof(db, {
        orderId: current.order_id,
        previous: "on_the_way",
        actorUserId: user.id,
        proof: parsed.proof!,
        riderJob: { id: jobId, riderId: rider.id },
      });
    });
    if (!saved) return { error: "This delivery changed before it could be saved. Refresh and check its latest stage." };
    revalidatePath("/owner");
    revalidatePath("/owner/orders");
    revalidatePath(`/owner/orders/${current.order_id}`);
    revalidatePath(`/deliveries/${current.order_code}`);
    revalidatePath(`/vendors/orders/${current.order_code}`);
    return {};
  } catch {
    return { error: "Delivery proof couldn’t be saved. The delivery is still open; try again." };
  }
}

export async function completeRiderPickup(jobId: string, form: FormData) {
  if (readOnlyPreview) return { error: "Proof submissions are disabled in the read-only preview." };
  const user = await getUser();
  if (!user) return { error: "Sign in to continue." };
  if (!z.uuid().safeParse(jobId).success) return { error: "Choose your current job." };
  const parsed = await parsePrivatePhoto(form);
  if (!parsed.photo) return { error: parsed.error ?? "Add a pickup photo to continue." };
  try {
    const result = await withDispatch(async db => {
      const { rows: [rider] } = await readRider(db, user.id);
      if (!rider) return { saved: false, orderCode: null as string | null, orderId: null as string | null };
      const { rows: [job] } = await db.query<{ order_id: string; order_code: string; status: string }>(`
        SELECT j.order_id,o.order_code,o.status FROM rider_jobs j JOIN orders o ON o.id=j.order_id
        WHERE j.id=$1 AND j.rider_id=$2 AND j.state='accepted'
      `, [jobId, rider.id]);
      if (!job) return { saved: false, orderCode: null as string | null, orderId: null as string | null };
      const didSave = await completePickupWithProof(db, {
        orderId: job.order_id,
        actorUserId: user.id,
        photo: parsed.photo!,
        riderJob: { id: jobId, riderId: rider.id },
      });
      return { saved: didSave, orderCode: didSave ? job.order_code : null, orderId: didSave ? job.order_id : null };
    });
    if (!result.saved || !result.orderCode || !result.orderId) return { error: "This job changed before the pickup photo could be saved. Refresh and check its latest stage." };
    revalidatePath("/owner");
    revalidatePath("/owner/orders");
    revalidatePath(`/owner/orders/${result.orderId}`);
    revalidatePath("/rider");
    revalidatePath(`/deliveries/${result.orderCode}`);
    revalidatePath(`/vendors/orders/${result.orderCode}`);
    return {};
  } catch {
    return { error: "Pickup photo couldn’t be saved. The order is still awaiting pickup; try again." };
  }
}
