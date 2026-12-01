"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "@/lib/auth";
import { withDispatch } from "@/lib/rider-dispatch";

export async function saveFee(id: string, _message: string, form: FormData) {
  await requireOwner();
  const fee = Number(form.get("fee"));
  if (!Number.isInteger(fee) || fee < 1 || fee > 2147483647) return "Enter a fee in whole naira.";
  const confirmed = form.get("confirmed") === "on";
  const result = await withDispatch(db => db.query(`
    WITH available AS (
      SELECT id FROM orders WHERE id = $1 AND status = 'order_received' FOR UPDATE
    )
    UPDATE rider_requests r SET agreed_fee = $2, higher_fee_confirmed = ($2 > r.starting_fee)
    FROM available WHERE r.order_id = available.id AND NOT r.price_locked AND $2 >= r.starting_fee
      AND ($2 = r.starting_fee OR $3::boolean)
      AND NOT EXISTS (SELECT 1 FROM dispatch_queue WHERE order_id=$1 AND waiting)
  `, [id, fee, confirmed]));
  if (!result.rowCount) return "Only an adjustable fee can be changed before dispatch. Confirm the customer agreed to any increase.";
  revalidatePath("/owner/orders/" + id);
  revalidatePath("/deliveries");
  return "Delivery fee saved.";
}
