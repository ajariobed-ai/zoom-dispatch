"use client";

import { useActionState, useState } from "react";
import { nextStatuses, statusLabels, type OrderStatus } from "@/lib/dispatch";
import { updateOrderStatus, type OwnerActionState } from "../../actions";

export function OrderStatusForm({ id, status, riderName, rosterDispatch }: { id: string; status: OrderStatus; riderName: string; rosterDispatch: boolean }) {
  const [state, action, pending] = useActionState(updateOrderStatus.bind(null, id, status), {} as OwnerActionState);
  const choices = nextStatuses[status].filter(option => !rosterDispatch || option !== "rider_assigned");
  const [selected, setSelected] = useState(choices[0]);
  const [proofMethod, setProofMethod] = useState<"recipient_confirmation" | "photo">("recipient_confirmation");
  const [rider, setRider] = useState(riderName);
  const [note, setNote] = useState("");

  return (
    <form className="owner-list" action={action} aria-busy={pending}>
      {state.message && <p className="owner-message" role="alert">{state.message}</p>}
      <div className="field">
        <label htmlFor="order-status">Next stage</label>
        <select id="order-status" name="status" value={choices.includes(selected) ? selected : choices[0]} onChange={(event) => setSelected(event.target.value as OrderStatus)}>
          {choices.map((option) => <option key={option} value={option}>{statusLabels[option]}</option>)}
        </select>
      </div>
      {!rosterDispatch && <div className="field">
        <label htmlFor="order-rider">Rider name (optional)</label>
        <input id="order-rider" name="riderName" maxLength={100} value={rider} onChange={(event) => setRider(event.target.value)} />
      </div>}
      {selected === "picked_up" && <fieldset className="field">
        <legend className="font-bold">Pickup photo (required)</legend>
        <p>Upload a photo of the parcel at handoff before marking it picked up.</p>
        <label htmlFor="pickup-proof-photo">Photo (JPEG, PNG, or WebP; up to 750 KiB)</label>
        <input id="pickup-proof-photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" required />
      </fieldset>}
      {selected === "delivered" && <fieldset className="field">
        <legend className="font-bold">Proof of delivery (required)</legend>
        <label className="flex items-center gap-2">
          <input type="radio" name="method" value="recipient_confirmation" checked={proofMethod === "recipient_confirmation"} onChange={() => setProofMethod("recipient_confirmation")} />
          Recipient handoff confirmed
        </label>
        {proofMethod === "recipient_confirmation" && <div className="field">
          <label htmlFor="delivery-recipient-name">Recipient name (optional)</label>
          <input id="delivery-recipient-name" name="recipientName" maxLength={100} />
        </div>}
        <label className="flex items-center gap-2">
          <input type="radio" name="method" value="photo" checked={proofMethod === "photo"} onChange={() => setProofMethod("photo")} />
          Delivery photo
        </label>
        {proofMethod === "photo" && <div className="field">
          <label htmlFor="delivery-proof-photo">Photo (JPEG, PNG, or WebP; up to 750 KiB)</label>
          <input id="delivery-proof-photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" required />
        </div>}
      </fieldset>}
      <div className="field">
        <label htmlFor="order-note">Private note (optional)</label>
        <textarea id="order-note" name="note" rows={2} maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} />
      </div>
      <button className="button" type="submit" disabled={pending}>{pending ? "Saving…" : "Update status"}</button>
    </form>
  );
}
