"use client";

import { useActionState } from "react";
import { saveFee } from "./fee-action";

export function FeeForm({ id, starting, current }: { id: string; starting: number; current: number }) {
  const [message, submit, pending] = useActionState(saveFee.bind(null, id), "");
  return <form action={submit} className="owner-list">
    <label className="field">Delivery fee (₦)
      <input type="number" name="fee" min={starting} max={2147483647} defaultValue={current} required />
    </label>
    <label><input type="checkbox" name="confirmed" /> The customer agreed to the higher fee by phone or WhatsApp.</label>
    <button className="button" disabled={pending}>Save fee</button>
    <p role="status">{message}</p>
  </form>;
}
