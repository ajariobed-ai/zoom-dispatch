import "server-only";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { complaintLabels, maxComplaintPhotoBytes } from "@/lib/complaints";
import { getDatabase } from "@/lib/db";
import { allowPublicRequest } from "@/lib/public-request-limit";
import { parseOrderCode } from "@/lib/tracking";

export type ComplaintFormState = {
  status: "idle" | "saved" | "error";
  message?: string;
  fields?: Partial<Record<"orderCode" | "type" | "description" | "photo", string>>;
};

const details = z.object({
  type: z.enum(Object.keys(complaintLabels) as [keyof typeof complaintLabels, ...(keyof typeof complaintLabels)[]], { error: "Choose a problem type." }),
  description: z.string().trim().min(5, "Describe the problem in at least five characters.").max(2000, "Use 2,000 characters or fewer."),
});

const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function imageType(data: Buffer) {
  if (data.subarray(0, 8).equals(pngSignature)) return "image/png";
  if (data[0] === 255 && data[1] === 216 && data[2] === 255) return "image/jpeg";
  if (data.toString("ascii", 0, 4) === "RIFF" && data.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return null;
}

export async function submitComplaint(form: FormData): Promise<ComplaintFormState> {
  const submission = z.uuid().safeParse(form.get("submissionId"));
  if (!submission.success) return { status: "error", message: "Reload the form and try again." };
  const id = submission.data;
  const orderCode = parseOrderCode(form.get("orderCode"));
  const result = details.safeParse({ type: form.get("type"), description: form.get("description") });
  if (!orderCode || !result.success) {
    const fields: ComplaintFormState["fields"] = orderCode ? {} : { orderCode: "Enter the full order code from Zoom Dispatch." };
    if (!result.success) {
      for (const { path, message } of result.error.issues) {
        if (path[0] === "type" || path[0] === "description") fields[path[0]] = message;
      }
    }
    return { status: "error", message: "Check the fields marked below.", fields };
  }

  try {
    const uploads = form.getAll("photo");
    let image: Buffer | null = null;
    let mediaType: string | null = null;
    const file = uploads[0];
    if (uploads.length > 1 || (file !== undefined && !(file instanceof File))) {
      return { status: "error", fields: { photo: "Choose at most one photo." } };
    }
    if (file && file.size > 0) {
      if (file.size > maxComplaintPhotoBytes) {
        return { status: "error", fields: { photo: "Choose a photo no larger than 750 KiB." } };
      }
      image = Buffer.from(await file.arrayBuffer());
      mediaType = imageType(image);
      if (!mediaType) {
        return { status: "error", fields: { photo: "Choose a JPEG, PNG, or WebP photo." } };
      }
    }

    if (!await allowPublicRequest("complaint")) {
      return { status: "error", message: "Too many reports. Try again later or call dispatch." };
    }
    const database = getDatabase();
    const saved = await database.query(`
      WITH complaint AS (
        INSERT INTO complaints (id, order_code, type, description)
        SELECT $1::uuid, order_code, $3, $4 FROM orders WHERE order_code = $2
        ON CONFLICT (id) DO NOTHING RETURNING id
      ), photo AS (
        INSERT INTO complaint_photos (complaint_id, media_type, image_data)
        SELECT id, $5, $6::bytea FROM complaint WHERE $6::bytea IS NOT NULL
      )
      SELECT id FROM complaint
    `, [id, orderCode, result.data.type, result.data.description, mediaType, image]);
    if (!saved.rowCount) {
      const existing = await database.query("SELECT 1 FROM complaints WHERE id = $1 AND order_code = $2", [id, orderCode]);
      if (!existing.rowCount) {
        return { status: "error", fields: { orderCode: "We couldn’t find that order. Check the code or call dispatch." } };
      }
    }
  } catch {
    return { status: "error", message: "The report couldn’t be saved. Try again or call dispatch." };
  }
  revalidatePath("/owner");
  revalidatePath("/owner/complaints");
  return { status: "saved" };
}
