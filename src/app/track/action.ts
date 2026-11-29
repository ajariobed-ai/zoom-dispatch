"use server";

import { getDatabase } from "@/lib/db";
import type { OrderStatus } from "@/lib/dispatch";
import { allowPublicRequest } from "@/lib/public-request-limit";
import { parseOrderCode, type TrackingState } from "@/lib/tracking";

export async function lookupOrder(input: string): Promise<TrackingState> {
  const code = parseOrderCode(input);
  if (!code) return { status: "invalid_format" };

  try {
    if (!await allowPublicRequest("tracking")) {
      return { status: "error", message: "Too many lookups. Wait a few minutes and try again." };
    }
    const { rows } = await getDatabase().query<{ status: OrderStatus; history: OrderStatus[]; last_updated_at: Date }>(`
      SELECT o.status, COALESCE(updates.history, '{}') AS history,
             COALESCE(updates.last_updated_at, o.created_at) AS last_updated_at
      FROM orders o
      CROSS JOIN LATERAL (
        SELECT array_agg(u.status ORDER BY u.created_at, u.id) AS history,
               max(u.created_at) AS last_updated_at
        FROM status_updates u WHERE u.order_id = o.id
      ) updates
      WHERE o.order_code = $1
    `, [code]);
    const order = rows[0];
    if (!order) return { status: "unknown" };
    return {
      status: "found",
      result: {
        orderCode: code,
        currentStatus: order.status,
        reachedStages: [...new Set([...order.history, order.status])],
        lastUpdatedAt: order.last_updated_at.toISOString(),
      },
    };
  } catch {
    return { status: "error", message: "Tracking is temporarily unavailable. Try again or call dispatch." };
  }
}
