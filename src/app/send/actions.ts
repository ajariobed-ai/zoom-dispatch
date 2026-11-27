"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getUser } from "@/lib/auth";
import { getDatabase } from "@/lib/db";
import { addressSchema } from "@/lib/dispatch";
import { deliveryPrices } from "@/lib/delivery-prices";

export async function submitRequest(id: string, _state: string, form: FormData) {
  const user = await getUser();
  if (!user) redirect("/sign-in?next=send");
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
  const { category, recipient, parcel } = details.data;
  try {
    await getDatabase().query(`
      INSERT INTO rider_requests (id,user_id,category,starting_fee,pickup,dropoff,recipient,parcel)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (id) DO NOTHING
    `, [id,user.id,category,deliveryPrices[category].fee,pickup.data,dropoff.data,recipient,parcel]);
  } catch { return "Your request couldn’t be saved. Please try again."; }
  revalidatePath("/deliveries");
  revalidatePath("/owner");
  revalidatePath("/owner/orders");
  revalidatePath("/owner/customers/" + user.id);
  redirect("/deliveries");
}
