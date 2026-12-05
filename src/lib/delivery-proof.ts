import "server-only";
import sharp from "sharp";

export const maxDeliveryPhotoBytes = 750 * 1024;
export const maxStoredDeliveryPhotoBytes = 768_000;

export type DeliveryProofInput =
  | { method: "photo"; mediaType: "image/webp"; image: Buffer; recipientName: null }
  | { method: "recipient_confirmation"; mediaType: null; image: null; recipientName: string | null };

export type DeliveryProofResult = { proof?: DeliveryProofInput; error?: string };
export type PrivatePhoto = { mediaType: "image/webp"; image: Buffer };
export type PrivatePhotoResult = { photo?: PrivatePhoto; error?: string };

const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function detectedImageType(data: Buffer) {
  if (data.subarray(0, 8).equals(pngSignature)) return "png";
  if (data[0] === 255 && data[1] === 216 && data[2] === 255) return "jpeg";
  if (data.toString("ascii", 0, 4) === "RIFF" && data.toString("ascii", 8, 12) === "WEBP") return "webp";
  return null;
}

export async function parsePrivatePhoto(form: FormData, field = "photo"): Promise<PrivatePhotoResult> {
  const uploads = form.getAll(field);
  if (uploads.length !== 1 || !(uploads[0] instanceof File) || uploads[0].size === 0) {
    return { error: "Add a photo to continue." };
  }
  const file = uploads[0];
  if (file.size > maxDeliveryPhotoBytes) return { error: "Choose a photo no larger than 750 KiB." };

  const input = Buffer.from(await file.arrayBuffer());
  const actualType = detectedImageType(input);
  if (!actualType) return { error: "Choose a valid JPEG, PNG, or WebP image." };
  try {
    const image = sharp(input, { failOn: "error", limitInputPixels: 40_000_000 });
    const metadata = await image.metadata();
    if (metadata.format !== actualType || !metadata.width || !metadata.height) {
      return { error: "Choose a valid JPEG, PNG, or WebP image." };
    }
    for (const quality of [78, 68, 58]) {
      const compressed = await sharp(input, { failOn: "error", limitInputPixels: 40_000_000 })
        .rotate()
        .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
        .webp({ quality, effort: 4 })
        .toBuffer();
      if (compressed.byteLength <= maxStoredDeliveryPhotoBytes) {
        return { photo: { mediaType: "image/webp", image: compressed } };
      }
    }
  } catch {
    return { error: "That image couldn’t be processed. Choose another JPEG, PNG, or WebP photo." };
  }
  return { error: "That photo is too detailed to store. Choose a smaller image." };
}

export async function parseDeliveryProof(form: FormData): Promise<DeliveryProofResult> {
  const method = form.get("method");
  const nameValue = form.get("recipientName");
  if (nameValue !== null && typeof nameValue !== "string") return { error: "Enter a valid recipient name or leave it blank." };
  const recipientName = typeof nameValue === "string" ? nameValue.trim() : "";
  if (recipientName.length > 100) return { error: "Use 100 characters or fewer for the recipient name." };
  const uploads = form.getAll("photo");
  if (uploads.length > 1 || (uploads[0] !== undefined && !(uploads[0] instanceof File))) {
    return { error: "Choose one valid delivery photo." };
  }
  const file = uploads[0] instanceof File && uploads[0].size > 0 ? uploads[0] : null;

  if (method === "recipient_confirmation") {
    if (file) return { error: "Choose either a photo or recipient confirmation, not both." };
    return { proof: { method, mediaType: null, image: null, recipientName: recipientName || null } };
  }
  if (method !== "photo") return { error: "Choose a delivery photo or recipient confirmation." };
  if (!file) return { error: "Add a delivery photo to continue." };
  const parsed = await parsePrivatePhoto(form);
  if (!parsed.photo) return { error: parsed.error };
  return { proof: { method, mediaType: parsed.photo.mediaType, image: parsed.photo.image, recipientName: null } };
}
