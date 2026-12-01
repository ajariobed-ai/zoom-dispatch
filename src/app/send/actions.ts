"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getProfile, getUser } from "@/lib/auth";
import { getDatabase } from "@/lib/db";
import { addressSchema } from "@/lib/dispatch";
import { parcelPrices, parcelSizes } from "@/lib/delivery-prices";
import { parseOrderCode } from "@/lib/tracking";

export async function submitRequest(id: string, _state: string, form: FormData) {
  const user = await getUser();
  if (!user) redirect("/sign-in?next=send");
  const profile = await getProfile();
  if (profile === "rider" || profile === "rider-disabled") redirect("/rider");
  const address = (stop: string) => addressSchema.safeParse({
    area: "Other area", otherArea: form.get(stop+".area"), street: form.get(stop+".street"),
    landmark: form.get(stop+".landmark"), phone: form.get(stop+".phone"), landmarkDescription: "", locationPin: "",
  });
  const pickup = address("pickup"), dropoff = address("dropoff");
  const details = z.object({id:z.uuid(), category:z.enum(["ring","city"]), recipient:z.string().trim().min(2).max(100),
    parcel:z.string().trim().min(2).max(300)}).safeParse({id, category:form.get("category"), recipient:form.get("recipient"), parcel:form.get("parcel")});
  if (!pickup.success) return "Pickup: " + pickup.error.issues[0].message;
  if (!dropoff.success) return "Drop-off: " + dropoff.error.issues[0].message;
  if (!details.success) return "Check your delivery service, recipient name and parcel description.";
  const size = z.enum(parcelSizes).safeParse(form.get("size"));
  if (!size.success) return "Choose Small or Large to confirm your parcel size.";
  const { category, recipient, parcel } = details.data;
  const retryMessage = "We couldn’t save your booking and tracking code. Please try again.";
  try {
    const connection = await getDatabase().connect();
    try {
      await connection.query("BEGIN ISOLATION LEVEL READ COMMITTED");
      await connection.query(`
        INSERT INTO rider_requests (id,user_id,category,starting_fee,pickup,dropoff,recipient,parcel)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (id) DO NOTHING
      `, [id,user.id,category,parcelPrices[size.data].fee,pickup.data,dropoff.data,recipient,parcel]);

      // The AFTER INSERT trigger's updates are visible to a separate statement.
      const { rows } = await connection.query<{ order_code: string }>(`
        SELECT o.order_code
        FROM rider_requests r JOIN orders o ON o.id = r.order_id
        WHERE r.id = $1 AND r.user_id = $2 AND r.status = 'accepted'
          AND EXISTS (
            SELECT 1 FROM status_updates s
            WHERE s.order_id = o.id AND s.status = 'order_received'
          )
      `, [id, user.id]);
      const code = rows[0]?.order_code;
      if (!code || parseOrderCode(code) !== code) {
        throw new Error("Booking has no trackable order.");
      }
      await connection.query("COMMIT");
    } catch (error) {
      await connection.query("ROLLBACK").catch(() => {});
      throw error;
    } finally {
      connection.release();
    }
  } catch {
    return retryMessage;
  }
  revalidatePath("/deliveries");
  if (profile === "client") revalidatePath("/clients/account");
  revalidatePath("/owner");
  revalidatePath("/owner/orders");
  revalidatePath("/owner/customers/" + user.id);
  redirect("/deliveries");
}
