import { z } from "zod";
import { checkPayment } from "@/lib/parcel-checkout";
import { authenticPaystackWebhook, paystackTestConfig } from "@/lib/paystack";

export async function POST(request: Request) {
  if (!paystackTestConfig()) return new Response(null, { status: 404 });
  const body = Buffer.from(await request.arrayBuffer());
  if (!authenticPaystackWebhook(body, request.headers.get("x-paystack-signature"))) {
    return new Response(null, { status: 401 });
  }
  try {
    const event = z.object({
      event: z.literal("charge.success"),
      data: z.object({ reference: z.uuid() }),
    }).safeParse(JSON.parse(body.toString("utf8")));
    if (event.success) {
      const result = await checkPayment(event.data.data.reference);
      if (result === "pending") return new Response(null, { status: 503 });
    }
    return new Response(null, { status: 200 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
