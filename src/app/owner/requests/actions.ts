"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireOwner } from "@/lib/auth";
import { getDatabase } from "@/lib/db";

export async function reviewRequest(id: string, _state: string, form: FormData) {
  await requireOwner();
  if (!z.uuid().safeParse(id).success) return "Invalid request.";
  let orderId: string | undefined;
  try {
    const db = getDatabase();
    if (form.get("decision") === "decline") {
      const reason = z.string().trim().min(2).max(240).safeParse(form.get("reason"));
      if (!reason.success) return "Give a short reason for the customer.";
      const result = await db.query("UPDATE rider_requests SET status='declined', decline_reason=$2 WHERE id=$1 AND status='pending'",[id,reason.data]);
      if (!result.rowCount) return "This request has already been reviewed.";
    } else if (form.get("decision") === "accept") {
      const fee = Number(form.get("fee"));
      if (!Number.isInteger(fee) || fee <= 0 || fee > 2147483647) return "Enter a valid fee in whole naira.";
      const code = "ZD-" + randomBytes(10).toString("hex").toUpperCase();
      const result = await db.query<{order_id:string}>(`
        WITH pending AS (
          SELECT * FROM rider_requests WHERE id=$1 AND status='pending'
            AND $2::int >= starting_fee AND ($2 = starting_fee OR $3::boolean) FOR UPDATE
        ), created AS (
          INSERT INTO orders(order_code,pickup_address,dropoff_address)
          SELECT $4,pickup,dropoff FROM pending RETURNING id,status
        ), history AS (
          INSERT INTO status_updates(order_id,status) SELECT id,status FROM created
        )
        UPDATE rider_requests r SET status='accepted', agreed_fee=$2, higher_fee_confirmed=($2 > starting_fee), order_id=c.id
        FROM created c WHERE r.id=$1 RETURNING order_id
      `,[id,fee,form.get("confirmed")==="on",code]);
      if (!result.rowCount) return "Check that the request is pending, the fee meets the starting price, and any increase has the customer’s agreement.";
      orderId=result.rows[0].order_id;
    } else return "Choose a decision.";
  } catch { return "The decision couldn’t be saved. Refresh the request and try again."; }
  for (const path of ["/owner","/owner/requests","/owner/orders","/deliveries"]) revalidatePath(path);
  redirect(orderId ? "/owner/orders/"+orderId : "/owner/requests");
}
