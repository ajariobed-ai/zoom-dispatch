"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import sharp from "sharp";
import { getAuth, getProfile } from "@/lib/auth";

export async function saveAccountAvatar(form: FormData): Promise<{ error: string } | { photo: string }> {
  const profile = await getProfile();
  if (profile !== "client" && profile !== "vendor") {
    return { error: "Sign in to your delivery account to change your photo." };
  }

  const file = form.get("photo");
  if (!(file instanceof File) || !file.size || file.size > 64 * 1024) {
    return { error: "Choose a JPEG, PNG, or WebP photo and try again." };
  }

  let photo: string;
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 160 * 160 });
    if ((await image.metadata()).format !== "jpeg") {
      return { error: "Choose a JPEG, PNG, or WebP photo and try again." };
    }
    const thumbnail = await image.resize(160, 160).webp({ quality: 72 }).toBuffer();
    photo = `data:image/webp;base64,${thumbnail.toString("base64")}`;
  } catch {
    return { error: "This photo couldn’t be read. Try another image." };
  }

  try {
    await getAuth().api.updateUser({ headers: await headers(), body: { image: photo } });
  } catch {
    return { error: "Your photo couldn’t be saved. Please try again." };
  }

  revalidatePath(profile === "vendor" ? "/vendors/account" : "/clients/account");
  return { photo };
}
