import { z } from "zod";
import { getOwner } from "@/lib/auth";
import { getDatabase } from "@/lib/db";

const privateHeaders = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await getOwner()) return new Response(null, { status: 401, headers: privateHeaders });
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) return new Response(null, { status: 404, headers: privateHeaders });

  const { rows } = await getDatabase().query<{ media_type: string; image_data: Buffer }>(
    "SELECT media_type, image_data FROM complaint_photos WHERE complaint_id = $1", [id],
  );
  const photo = rows[0];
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
