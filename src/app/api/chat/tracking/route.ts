import { lookupOrder } from "@/app/track/action";
import { statusLabels } from "@/lib/dispatch";

export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  const body = await request.json().catch(() => null);
  if (typeof body?.code !== "string") {
    return Response.json({ status: "unknown" }, { status: 400, headers });
  }

  const lookup = await lookupOrder(body.code);
  if (lookup.status === "found") {
    return Response.json({
      status: "found",
      stage: statusLabels[lookup.result.currentStatus],
      lastUpdatedAt: lookup.result.lastUpdatedAt,
    }, { headers });
  }
  if (lookup.status === "error") {
    return Response.json({ status: "unavailable" }, { status: 503, headers });
  }
  return Response.json({ status: "unknown" }, { status: 404, headers });
}
