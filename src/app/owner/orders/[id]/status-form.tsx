"use client";

import { useActionState, useState } from "react";
import { nextStatuses, statusLabels, type OrderStatus } from "@/lib/dispatch";
import { updateOrderStatus, type OwnerActionState } from "../../actions";

export function OrderStatusForm({ id, status, riderName, rosterDispatch }: { id: string; status: OrderStatus; riderName: string; rosterDispatch: boolean }) {
  const [state, action, pending] = useActionState(updateOrderStatus.bind(null, id, status), {} as OwnerActionState);
  const choices = nextStatuses[status].filter(option => !rosterDispatch || option !== "rider_assigned");
  const [selected, setSelected] = useState(choices[0]);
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
      <div className="field">
        <label htmlFor="order-note">Private note (optional)</label>
        <textarea id="order-note" name="note" rows={2} maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} />
      </div>
      <button className="button" type="submit" disabled={pending}>{pending ? "Saving…" : "Update status"}</button>
    </form>
  );
}
