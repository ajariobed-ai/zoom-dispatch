import { getOwner, getUser } from "@/lib/auth";
import { getDatabase } from "@/lib/db";
import { parseOrderCode } from "@/lib/tracking";

const privateHeaders = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function GET(_request: Request, { params }: { params: Promise<{ orderCode: string }> }) {
  const user = await getUser();
  if (!user) return new Response(null, { status: 401, headers: privateHeaders });
  if (!await getOwner()) return new Response(null, { status: 403, headers: privateHeaders });
  const { orderCode: rawCode } = await params;
  const orderCode = parseOrderCode(rawCode);
  if (!orderCode) return new Response(null, { status: 404, headers: privateHeaders });

  const { rows: [photo] } = await getDatabase().query<{ media_type: string; image_data: Buffer }>(`
    SELECT p.media_type,p.image_data FROM pickup_photo_proofs p JOIN orders o ON o.id=p.order_id
    WHERE o.order_code=$1
  `, [orderCode]);
  if (!photo) return new Response(null, { status: 404, headers: privateHeaders });
  return new Response(new Uint8Array(photo.image_data), {
    headers: {
      ...privateHeaders,
      "Content-Type": photo.media_type,
      "Content-Disposition": "inline",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
