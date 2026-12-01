"use client";

import Image from "next/image";
import { useRef, useState, type ChangeEvent } from "react";
import { saveAccountAvatar } from "./avatar-action";
import styles from "./dashboard.module.css";

const acceptedTypes = ["image/jpeg", "image/png", "image/webp"];

async function prepareAvatar(file: File) {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 160;
    canvas.height = 160;
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) throw new Error("Image canvas unavailable");
    const side = Math.min(bitmap.width, bitmap.height);
    context.fillStyle = "#f6f8fa";
    context.fillRect(0, 0, 160, 160);
    context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 160, 160);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Image conversion failed")), "image/jpeg", .84);
    });
  } finally {
    bitmap.close();
  }
}

export function AccountAvatar({ name, photo, fallback }: { name: string; photo?: string | null; fallback: "C" | "V" }) {
  const input = useRef<HTMLInputElement>(null);
  const [loadedPhoto, setLoadedPhoto] = useState<string | null>(null);
  const [savedPhoto, setSavedPhoto] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; error?: boolean } | null>(null);
  const initials = name.trim().split(/\s+/).slice(0, 2)
    .map((word) => Array.from(word)[0]?.toUpperCase()).join("") || fallback;
  const candidate = savedPhoto ?? photo;
  const src = candidate && (
    /^data:image\/webp;base64,[A-Za-z0-9+/]{1,32768}={0,2}$/.test(candidate) ||
    (URL.canParse(candidate) && new URL(candidate).protocol === "https:")
  ) ? candidate : null;

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file || uploading) return;
    if (!acceptedTypes.includes(file.type) || !file.size || file.size > 12 * 1024 * 1024) {
      setFeedback({ text: "Choose a JPEG, PNG, or WebP photo up to 12 MB.", error: true });
      return;
    }

    setUploading(true);
    setFeedback({ text: "Saving photo…" });
    try {
      const form = new FormData();
      form.set("photo", await prepareAvatar(file), "profile.jpg");
      const result = await saveAccountAvatar(form);
      if ("photo" in result) {
        setSavedPhoto(result.photo);
        setFeedback({ text: "Profile photo saved." });
      } else {
        setFeedback({ text: result.error, error: true });
      }
    } catch {
      setFeedback({ text: "This photo couldn’t be uploaded. Try another image.", error: true });
    } finally {
      setUploading(false);
    }
  }

  return (
    <>
      <div className={styles.avatarControl}>
        <input ref={input} type="file" accept={acceptedTypes.join(",")} onChange={upload} hidden />
        <button type="button" className={styles.avatar}
          aria-label={src ? "Change profile photo" : "Upload profile photo"}
          aria-busy={uploading}
          aria-disabled={uploading}
          onClick={() => { if (!uploading) input.current?.click(); }}>
          <span aria-hidden="true">{initials}</span>
          {src && (
            <Image key={src} src={src} alt="" width={64} height={64} unoptimized referrerPolicy="no-referrer"
              data-loaded={loadedPhoto === src}
              onLoad={() => setLoadedPhoto(src)}
              onError={() => setLoadedPhoto(null)} />
          )}
          <span className={styles.avatarBadge} aria-hidden="true">+</span>
        </button>
      </div>
      {feedback && (
        <p className={styles.avatarFeedback} role={feedback.error ? "alert" : "status"}>{feedback.text}</p>
      )}
    </>
  );
}
