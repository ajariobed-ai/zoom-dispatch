import { getOwner, getProfile, getUser } from "@/lib/auth";
import { getDatabase } from "@/lib/db";
import { parseOrderCode } from "@/lib/tracking";

const privateHeaders = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function GET(_request: Request, { params }: { params: Promise<{ orderCode: string }> }) {
  const user = await getUser();
  if (!user) return new Response(null, { status: 401, headers: privateHeaders });
  const { orderCode: rawCode } = await params;
  const orderCode = parseOrderCode(rawCode);
  if (!orderCode) return new Response(null, { status: 404, headers: privateHeaders });

  const isOwner = Boolean(await getOwner());
  const profile = await getProfile();
  if (!isOwner && profile !== "client" && profile !== "vendor") {
    return new Response(null, { status: 403, headers: privateHeaders });
  }
  const { rows: [photo] } = await getDatabase().query<{ media_type: string; image_data: Buffer }>(`
    SELECT p.media_type,p.image_data FROM pickup_photo_proofs p JOIN orders o ON o.id=p.order_id
    WHERE o.order_code=$1 AND (
      $2::boolean OR
      ($3='client' AND EXISTS (SELECT 1 FROM rider_requests r WHERE r.order_id=o.id AND r.user_id=$4)) OR
      ($3='vendor' AND (
        EXISTS (SELECT 1 FROM vendors v WHERE v.id=o.vendor_id AND v.account_user_id=$4) OR
        EXISTS (SELECT 1 FROM rider_requests r WHERE r.order_id=o.id AND r.user_id=$4)
      ))
    )
  `, [orderCode, isOwner, profile, user.id]);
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
