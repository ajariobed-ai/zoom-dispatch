"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { addressSummary, statusLabels, type DispatchAddress } from "@/lib/dispatch";
import type { RiderJob } from "@/lib/rider-dispatch";
import { completeRiderDelivery, completeRiderPickup, updateRider } from "./actions";

function Stop({ title, address }: {title:string;address:DispatchAddress}) {
  return <div>
    <h3 className="font-bold">{title}</h3>
    <p className="whitespace-pre-line break-words">{addressSummary(address)}</p>
    {address.phone && <a className="text-link inline-flex min-h-11 items-center" href={"tel:" + address.phone}>Call contact</a>}
  </div>;
}

export function RiderWorkspace({ name, online, job }: {
  name:string; online:boolean; job:(Omit<RiderJob,"expires_at"> & {expires_at:string|null}) | null;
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
  const run = useCallback(async (command: string, id?: string) => {
    const heartbeat = command === "heartbeat";
    const previous = request.current;
    if (heartbeat ? previous : changingJob.current) return;
    if (!heartbeat) {
      changingJob.current = true;
      setPending(true);
      setError("");
    }
    const next = (async () => {
      await previous;
      try {
        let result;
        if (command === "picked_up" && id) {
          const form = new FormData();
          const photo = pickupPhotoInput.current?.files?.[0];
          if (photo) form.set("photo",photo);
          result = await completeRiderPickup(id,form);
          if (!result.error && pickupPhotoInput.current) pickupPhotoInput.current.value = "";
        } else if (command === "delivered" && id) {
          const form = new FormData();
          form.set("method",proofMethod);
          form.set("recipientName",recipientName);
          const photo = photoInput.current?.files?.[0];
          if (photo) form.set("photo",photo);
          result = await completeRiderDelivery(id,form);
        } else {
          result = await updateRider(command,id);
        }
        if (result.error) setError(result.error);
        else if (heartbeat) setError(old => old === "Connection lost. Retrying…" ? "" : old);
        router.refresh();
      } catch {
        setError("Connection lost. Retrying…");
      }
    })();
    request.current = next;
    await next;
    if (request.current === next) request.current = null;
    if (!heartbeat) {
      changingJob.current = false;
      setPending(false);
    }
  },[proofMethod,recipientName,router]);
  useEffect(() => {
    void run("heartbeat");
    const timer = setInterval(() => void run("heartbeat"),15000);
    const visible = () => { if (!document.hidden) void run("heartbeat"); };
    document.addEventListener("visibilitychange",visible);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange",visible); };
  },[run]);
  useEffect(() => {
    if (!job?.expires_at) return;
    const update = () => setNow(Date.now());
    update();
    const timer = setInterval(update,1000);
    return () => clearInterval(timer);
  },[job?.expires_at]);

  const remaining = job?.expires_at && now !== null ? Math.max(0,Math.ceil((Date.parse(job.expires_at)-now)/1000)) : null;
  const next = job?.status === "rider_assigned" ? "picked_up" : job?.status === "picked_up" ? "on_the_way" :
    job?.status === "on_the_way" ? "delivered" : null;
  return <section className="wrap form-page form-page-narrow">
    <div className="form-intro"><h1>Rider portal</h1><p>Hello, {name}</p></div>
    <div className="form-card">
      <div className="owner-row"><h2>Availability</h2><strong>{online ? "Online" : "Offline"}</strong></div>
      <button className="button" type="button" role="switch" aria-label="Available for delivery offers" aria-checked={online}
        onClick={() => void run(online ? "offline" : "online")} disabled={pending}>{online ? "Go offline" : "Go online"}</button>
      {error && <p className="error-summary" role="alert">{error}</p>}
    </div>
    {!job && <section className="form-card"><h2>No current job</h2><p>{online ? "Keep this portal open to receive delivery offers." : "Go online when you’re ready to receive delivery offers."}</p></section>}
    {job?.state === "offered" && <section className="form-card">
      <h2>New delivery offer</h2>
      <p className="break-words"><strong>{job.pickup_area}</strong> to <strong>{job.dropoff_area}</strong></p>
      {remaining !== null && <p>{remaining ? `Offer expires in ${remaining} seconds.` : "This offer has expired."}</p>}
      <div className="owner-actions">
        <button className="button" onClick={() => void run("accept",job.id)} disabled={pending || remaining === 0}>Accept job</button>
        <button className="button button-secondary" onClick={() => void run("decline",job.id)} disabled={pending || remaining === 0}>Decline</button>
      </div>
    </section>}
    {job?.state === "accepted" && <section className="form-card">
      <h2>Assigned job</h2>
      <div className="owner-row"><strong className="owner-code">{job.order_code}</strong>
        <span className="owner-status" data-status={job.status}>{statusLabels[job.status]}</span></div>
      {job.pickup && <Stop title="Pickup" address={job.pickup} />}
      {job.dropoff && <Stop title="Drop-off" address={job.dropoff} />}
      {job.recipient && <p><strong>Recipient</strong> {job.recipient}</p>}
      {job.parcel && <p><strong>Parcel</strong> {job.parcel}</p>}
      {next === "delivered" && <fieldset className="field">
        <legend className="font-bold">Proof of delivery (required)</legend>
        <label className="flex items-center gap-2">
          <input type="radio" name="rider-proof-method" value="recipient_confirmation" checked={proofMethod === "recipient_confirmation"} onChange={() => setProofMethod("recipient_confirmation")} />
          Recipient handoff confirmed
        </label>
        {proofMethod === "recipient_confirmation" && <div className="field">
          <label htmlFor="rider-recipient-name">Recipient name (optional)</label>
          <input id="rider-recipient-name" value={recipientName} maxLength={100} onChange={event => setRecipientName(event.target.value)} />
        </div>}
        <label className="flex items-center gap-2">
          <input type="radio" name="rider-proof-method" value="photo" checked={proofMethod === "photo"} onChange={() => setProofMethod("photo")} />
          Delivery photo
        </label>
        {proofMethod === "photo" && <div className="field">
          <label htmlFor="rider-proof-photo">Photo (JPEG, PNG, or WebP; up to 750 KiB)</label>
          <input ref={photoInput} id="rider-proof-photo" type="file" accept="image/jpeg,image/png,image/webp" required />
        </div>}
        <button className="button" type="button" onClick={() => void run("delivered",job.id)} disabled={pending}>
          {pending ? "Saving proof…" : "Mark delivered"}
        </button>
      </fieldset>}
      {next === "picked_up" && <fieldset className="field">
        <legend className="font-bold">Pickup photo (required)</legend>
        <p>Photograph the parcel at handoff before carrying it.</p>
        <label htmlFor="rider-pickup-photo">Photo (JPEG, PNG, or WebP; up to 750 KiB)</label>
        <input ref={pickupPhotoInput} id="rider-pickup-photo" type="file" accept="image/jpeg,image/png,image/webp" capture="environment" required />
        <button className="button" type="button" onClick={() => void run("picked_up",job.id)} disabled={pending}>
          {pending ? "Saving pickup photo…" : "Save photo and mark picked up"}
        </button>
      </fieldset>}
      {next === "on_the_way" && <button className="button" onClick={() => void run(next,job.id)} disabled={pending}>Mark {statusLabels[next].toLowerCase()}</button>}
    </section>}
  </section>;
}
