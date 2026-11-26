"use client";

import { useActionState, useState } from "react";
import { reviewRequest } from "./actions";

export function ReviewForm({ id, startingFee }: { id: string; startingFee: number }) {
  const [error, submit, pending] = useActionState(reviewRequest.bind(null,id), "");
  const [decision,setDecision] = useState("accept");
  const [fee,setFee] = useState(String(startingFee));
  return <form className="form-card" action={submit}>
    <label className="field">Decision<select name="decision" value={decision} onChange={e=>setDecision(e.target.value)}>
      <option value="accept">Accept request</option><option value="decline">Decline request</option>
    </select></label>
    {decision === "accept" ? <>
      <label className="field">Agreed fee in naira<input name="fee" type="number" min={startingFee} max={2147483647} required value={fee} onChange={e=>setFee(e.target.value)} /></label>
      {Number(fee)>startingFee && <label><input name="confirmed" type="checkbox" required /> The customer agreed to this higher fee by phone or WhatsApp.</label>}
    </> : <label className="field">Reason shown to customer<input name="reason" required minLength={2} maxLength={240} /></label>}
    {error && <p role="alert">{error}</p>}
    <button className="button" disabled={pending}>{decision === "accept" ? "Confirm delivery" : "Decline delivery"}</button>
  </form>;
}
