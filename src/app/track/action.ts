"use server";

import { getDatabase } from "@/lib/db";
import type { OrderStatus } from "@/lib/dispatch";
import { allowPublicRequest } from "@/lib/public-request-limit";
import { parseOrderCode, type TrackingState } from "@/lib/tracking";

export async function lookupOrder(input: string): Promise<TrackingState> {
  const code = parseOrderCode(input);
  if (!code) return { status: "unknown" };

  try {
    if (!await allowPublicRequest("tracking")) {
      return { status: "error", message: "Too many lookups. Wait a few minutes and try again." };
    }
    const { rows } = await getDatabase().query<{ status: OrderStatus; history: OrderStatus[] }>(`
      SELECT o.status, ARRAY(
        SELECT u.status FROM status_updates u
        WHERE u.order_id = o.id ORDER BY u.created_at, u.id
      ) AS history
      FROM orders o WHERE o.order_code = $1
    `, [code]);
    const order = rows[0];
    if (!order) return { status: "unknown" };
    return {
      status: "found",
      result: { orderCode: code, currentStatus: order.status, reachedStages: [...new Set([...order.history, order.status])] },
    };
  } catch {
    return { status: "error", message: "Tracking is temporarily unavailable. Try again or call dispatch." };
  }
}
