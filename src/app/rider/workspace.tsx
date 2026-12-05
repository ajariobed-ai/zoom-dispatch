"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { statusLabels, type DispatchAddress } from "@/lib/dispatch";
import type { RiderJob, RiderStats } from "@/lib/rider-dispatch";
import { completeRiderDelivery, completeRiderPickup, updateRider } from "./actions";
import styles from "./rider-workspace.module.css";

const proofUploadLimit = 750 * 1024;
const proofOriginalLimit = 20 * 1024 * 1024;

async function prepareProofPhoto(file: File) {
  if (file.size > proofOriginalLimit) {
    throw new Error("Choose a photo smaller than 20 MB.");
  }
  if (file.size <= proofUploadLimit) return file;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Choose a JPEG, PNG, or WebP photo.");
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("That photo couldn’t be opened. Choose another JPEG, PNG, or WebP image.");
  }
  try {
    if (bitmap.width * bitmap.height > 40_000_000) {
      throw new Error("This photo is too large to process. Choose a lower-resolution image.");
    }
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) throw new Error("This browser couldn’t prepare the photo. Try another browser.");

    for (const maxDimension of [1600, 1280, 1024, 800]) {
      const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.82, 0.72, 0.62, 0.52]) {
        const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/webp", quality));
        if (blob?.type === "image/webp" && blob.size <= proofUploadLimit) {
          const baseName = file.name.replace(/\.[^.]+$/, "") || "delivery-proof";
          return new File([blob], `${baseName}.webp`, { type: "image/webp", lastModified: Date.now() });
        }
      }
    }
  } finally {
    bitmap.close();
  }
  throw new Error("The photo couldn’t be reduced enough to upload. Choose a smaller image.");
}

function directionsHref(address: DispatchAddress) {
  const destination = [address.street, address.area, address.landmark].filter(Boolean).join(", ");
  const query = new URLSearchParams({ api: "1", destination, travelmode: "two-wheeler", dir_action: "navigate" });
  return `https://www.google.com/maps/dir/?${query}`;
}

function Stop({ title, address, current }: { title:string; address:DispatchAddress; current:boolean }) {
  const readableAddress = [`${address.street}, ${address.area}`, `Landmark: ${address.landmark}`, address.landmarkDescription ? `Directions: ${address.landmarkDescription}` : "", `Contact: ${address.phone}`].filter(Boolean).join("\n");
  return <article className={`${styles.stop} ${current ? styles.currentStop : ""}`}>
    <div className={styles.stopHeading}><span className={styles.stopDot} aria-hidden="true"/><h3>{title}</h3>{current && <span className={styles.currentLabel}>Next stop</span>}</div>
    <p className={styles.address}>{readableAddress}</p>
    {!address.landmarkDescription && <p className={styles.directionsNote}>Detailed directions aren’t saved for this older delivery. Use the street and landmark above.</p>}
    <div className={styles.stopActions}><a className="button" href={directionsHref(address)} target="_blank" rel="noopener noreferrer">Navigate to {title.toLowerCase()}</a>
      {address.phone && <a className="text-link" href={"tel:" + address.phone}>Call contact</a>}</div>
  </article>;
}

export function RiderWorkspace({ name, online, job, stats, readOnly = false }: {
  name:string; online:boolean; job:(Omit<RiderJob,"expires_at"> & {expires_at:string|null}) | null; stats:RiderStats; readOnly?:boolean;
}) {
  const router = useRouter();
  const request = useRef<Promise<void> | null>(null);
  const changingJob = useRef(false);
  const [pending,setPending] = useState(false);
  const [error,setError] = useState("");
  const [proofMethod,setProofMethod] = useState<"recipient_confirmation"|"photo">("recipient_confirmation");
  const [recipientName,setRecipientName] = useState("");
  const photoInput = useRef<HTMLInputElement>(null);
  const pickupPhotoInput = useRef<HTMLInputElement>(null);
  const [now,setNow] = useState<number|null>(null);
  const [period,setPeriod] = useState<"today"|"week"|"allTime">("today");
  const run = useCallback(async (command: string, id?: string) => {
    if (readOnly) return;
    const heartbeat = command === "heartbeat";
    const previous = request.current;
    if (heartbeat ? previous : changingJob.current) return;
    if (!heartbeat) { changingJob.current = true; setPending(true); setError(""); }
    const nextRequest = (async () => {
      await previous;
      try {
        let result;
        if (command === "picked_up" && id) {
          const photo = pickupPhotoInput.current?.files?.[0];
          if (!photo) {
            setError("Choose a pickup photo before continuing.");
            return;
          }
          const uploadPhoto = await prepareProofPhoto(photo);
          const form = new FormData();
          form.set("photo", uploadPhoto);
          result = await completeRiderPickup(id,form);
        } else if (command === "delivered" && id) {
          const form = new FormData(); form.set("method",proofMethod); form.set("recipientName",recipientName);
          if (proofMethod === "photo") {
            const photo = photoInput.current?.files?.[0];
            if (!photo) {
              setError("Choose a delivery photo before continuing.");
              return;
            }
            form.set("photo", await prepareProofPhoto(photo));
          }
          result = await completeRiderDelivery(id,form);
        } else result = await updateRider(command,id);
        if (result.error) setError(result.error);
        else if (heartbeat) setError(old => old === "Connection lost. Retrying…" ? "" : old);
        else {
          if (command === "picked_up" && pickupPhotoInput.current) pickupPhotoInput.current.value = "";
          if (command === "delivered" && photoInput.current) photoInput.current.value = "";
          router.refresh();
        }
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "The photo couldn’t be saved. Check your connection and try again.");
      }
    })();
    request.current = nextRequest; await nextRequest;
    if (request.current === nextRequest) request.current = null;
    if (!heartbeat) { changingJob.current = false; setPending(false); }
  },[proofMethod,recipientName,readOnly,router]);
  useEffect(() => {
    if (readOnly) return;
    void run("heartbeat"); const timer = setInterval(() => void run("heartbeat"),15000);
    const visible = () => { if (!document.hidden) void run("heartbeat"); };
    document.addEventListener("visibilitychange",visible);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange",visible); };
  },[readOnly,run]);
  useEffect(() => {
    if (!job?.expires_at) return;
    const update = () => setNow(Date.now()); update(); const timer = setInterval(update,1000);
    return () => clearInterval(timer);
  },[job?.expires_at]);

  const remaining = job?.expires_at && now !== null ? Math.max(0,Math.ceil((Date.parse(job.expires_at)-now)/1000)) : null;
  const next = job?.status === "rider_assigned" ? "picked_up" : job?.status === "picked_up" ? "on_the_way" : job?.status === "on_the_way" ? "delivered" : null;
  const currentStop = job?.status === "rider_assigned" ? "pickup" : job?.status === "picked_up" || job?.status === "on_the_way" ? "dropoff" : null;
  const counts = stats[period];
  return <main className={`wrap ${styles.dashboard}`}>
    {readOnly && <p className={styles.readOnlyNotice} role="status">Read-only preview connected to live account data. Availability, offers, and proof actions are disabled.</p>}
    <header className={styles.intro}><div><p className={styles.eyebrow}>Rider workspace</p><h1>Good day, {name}</h1><p>Manage your availability and current delivery.</p></div>
      <div className={styles.availability}><div><span className={`${styles.onlineDot} ${online ? styles.online : ""}`} aria-hidden="true"/><strong>{online ? "You’re online" : "You’re offline"}</strong><small>{online ? "Ready to receive delivery offers" : "Turn on availability when you’re ready"}</small></div>
        <button className="button" type="button" role="switch" aria-label="Available for delivery offers" aria-checked={online} onClick={() => void run(online ? "offline" : "online")} disabled={pending || readOnly}>{online ? "Go offline" : "Go online"}</button>
      </div>
    </header>
    <section className={styles.statsPanel} aria-labelledby="activity-heading">
      <div className={styles.statsHeader}><div><p className={styles.eyebrow}>Your activity</p><h2 id="activity-heading">Delivery summary</h2></div>
        <div className={styles.periods} aria-label="Activity period">{([{key:"today",label:"Today"},{key:"week",label:"This week"},{key:"allTime",label:"All time"}] as const).map(item =>
          <button key={item.key} type="button" aria-pressed={period === item.key} onClick={() => setPeriod(item.key)}>{item.label}</button>)}</div>
      </div>
      <div className={styles.statGrid}><article className={styles.statCard}><span className={styles.statIcon} aria-hidden="true">✓</span><div><strong>{counts.completed}</strong><h3>Deliveries completed</h3><p>Successfully delivered</p></div></article>
        <article className={styles.statCard}><span className={styles.statIcon} aria-hidden="true">↙</span><div><strong>{counts.declined}</strong><h3>Offers declined</h3><p>Offers you passed on</p></div></article></div>
    </section>
    {error && <p className="error-summary" role="alert">{error}</p>}
    <section className={styles.jobSection} aria-labelledby="job-heading"><div className={styles.sectionHeading}><div><p className={styles.eyebrow}>On the road</p><h2 id="job-heading">Current delivery</h2></div>{job?.state === "accepted" && <span className={styles.jobState}>In progress</span>}</div>
      {!job && <section className={styles.emptyCard}><div className={styles.emptyIcon} aria-hidden="true">⌁</div><h3>{online ? "You’re ready for your next delivery" : "No current job"}</h3><p>{online ? "Keep this page open to receive delivery offers." : "Go online when you’re ready to receive delivery offers."}</p><div className={styles.emptyLine}/></section>}
      {job?.state === "offered" && <section className={`${styles.offerCard} ${styles.jobCard}`}><div className={styles.offerTop}><div><p className={styles.eyebrow}>New assignment</p><h3>Delivery offer</h3></div><span className={styles.offerBadge}>Action needed</span></div>
        <div className={styles.offerRoute}><div><span className={styles.stopDot}/><small>Pickup</small><strong>{job.pickup_area}</strong></div><span aria-hidden="true">→</span><div><span className={styles.stopDot}/><small>Drop-off</small><strong>{job.dropoff_area}</strong></div></div>
        {remaining !== null && <p className={styles.expiry}>{remaining ? `Offer expires in ${remaining} seconds.` : "This offer has expired."}</p>}
        <div className={styles.jobActions}><button className="button" onClick={() => void run("accept",job.id)} disabled={pending || readOnly || remaining === 0}>Accept job</button><button className="button button-secondary" onClick={() => void run("decline",job.id)} disabled={pending || readOnly || remaining === 0}>Decline offer</button></div>
      </section>}
      {job?.state === "accepted" && <section className={`${styles.jobCard} ${styles.assignedCard}`}><div className={styles.assignedHeader}><div><p className={styles.eyebrow}>Delivery code</p><strong className="owner-code">{job.order_code}</strong></div><span className="owner-status" data-status={job.status}>{statusLabels[job.status]}</span></div>
        {job.pickup && <Stop title="Pickup" address={job.pickup} current={currentStop === "pickup"}/>}{job.dropoff && <Stop title="Drop-off" address={job.dropoff} current={currentStop === "dropoff"}/>}
        <div className={styles.parcelInfo}>{job.recipient && <p><strong>Recipient</strong><span>{job.recipient}</span></p>}{job.parcel && <p><strong>Parcel</strong><span>{job.parcel}</span></p>}</div>
        {next === "delivered" && <fieldset className={styles.proof}><legend>Proof of delivery (required)</legend>
          <label><input type="radio" name="rider-proof-method" value="recipient_confirmation" checked={proofMethod === "recipient_confirmation"} onChange={() => setProofMethod("recipient_confirmation")}/>Recipient handoff confirmed</label>
          {proofMethod === "recipient_confirmation" && <div className="field"><label htmlFor="rider-recipient-name">Recipient name (optional)</label><input id="rider-recipient-name" value={recipientName} maxLength={100} onChange={event => setRecipientName(event.target.value)}/></div>}
          <label><input type="radio" name="rider-proof-method" value="photo" checked={proofMethod === "photo"} onChange={() => setProofMethod("photo")}/>Delivery photo</label>
          {proofMethod === "photo" && <div className="field"><label htmlFor="rider-proof-photo">Photo (JPEG, PNG, or WebP; up to 20 MB)</label><input ref={photoInput} id="rider-proof-photo" type="file" accept="image/jpeg,image/png,image/webp" required disabled={readOnly}/><small>Large photos are resized on your device before upload.</small></div>}
          <button className="button" type="button" onClick={() => void run("delivered",job.id)} disabled={pending || readOnly}>{pending ? "Saving proof…" : "Mark delivered"}</button>
        </fieldset>}
        {next === "picked_up" && <fieldset className={styles.proof}><legend>Pickup photo (required)</legend><p>Photograph the parcel at handoff before carrying it.</p>
          <div className="field"><label htmlFor="rider-pickup-photo">Photo (JPEG, PNG, or WebP; up to 20 MB)</label><input ref={pickupPhotoInput} id="rider-pickup-photo" type="file" accept="image/jpeg,image/png,image/webp" capture="environment" required disabled={readOnly}/><small>Large photos are resized on your device before upload.</small></div>
          <button className="button" type="button" onClick={() => void run("picked_up",job.id)} disabled={pending || readOnly}>{pending ? "Preparing and saving photo…" : "Save photo and mark picked up"}</button>
        </fieldset>}
        {next === "on_the_way" && <button className="button" onClick={() => void run(next,job.id)} disabled={pending || readOnly}>Mark {statusLabels[next].toLowerCase()}</button>}
      </section>}
    </section>
  </main>;
}
