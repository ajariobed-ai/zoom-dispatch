"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { naira } from "@/lib/delivery-prices";

export function DispatchForm({ id, fee, assigned, waiting, state, offeredTo, canQueue, riders }: {
  id:string; fee:number|null; assigned:boolean; waiting:boolean|null; state:string|null; offeredTo:string|null; canQueue:boolean;
  riders:{id:string;name:string}[];
}) {
  const router = useRouter();
  const [message,setMessage] = useState("");
  const [pending,setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const button = (event.nativeEvent as SubmitEvent).submitter;
    if (pending || !(button instanceof HTMLButtonElement)) return;
    const fields = new FormData(event.currentTarget);
    setPending(true);
    setMessage("");
    try {
      const response = await fetch(`/owner/orders/${id}/dispatch`, {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          command:button.value,
          rider:fields.get("rider") ?? "",
          fee:fields.has("feeConfirmed") ? fee : null,
        }),
      });
      const result = await response.json();
      setMessage(result.message);
      if (response.ok || response.status === 409) router.refresh();
    } catch {
      setMessage("Dispatch couldn’t be updated. Try again.");
    } finally {
      setPending(false);
    }
  }
  const canStart = !assigned && (canQueue || riders.length > 0);
  const status = assigned ? "Rider assigned" : state === "offered" ? "Offer pending" :
    waiting ? canQueue ? "Waiting for rider" : "Pilot paused" : waiting === false ? "Dispatch paused" : "Awaiting dispatch";
  return <section className="owner-card">
    <h2>Rider dispatch</h2>
    <p><strong>{status}</strong></p>
    {state === "offered" && offeredTo && <p>Offered to {offeredTo}</p>}
    {!riders.length && <p>No roster riders are currently available.</p>}
    <form onSubmit={submit} className="owner-list" aria-busy={pending}>
      {fee !== null && canStart && !waiting &&
        <label className="flex items-center gap-2">
          <input type="checkbox" name="feeConfirmed" /> I’ve confirmed the {naira(fee)} delivery fee.
        </label>}
      <div className="owner-actions">
        {!assigned && canQueue && waiting === null && <button className="button" name="command" value="ready" disabled={pending}>Ready for dispatch</button>}
        {!assigned && canQueue && waiting !== null && <button className="button button-secondary" name="command" value="retry" disabled={pending}>Retry dispatch</button>}
        {!assigned && waiting && <button className="button button-secondary" name="command" value="withdraw" disabled={pending}>
          {state === "offered" ? "Withdraw offer" : "Pause dispatch"}
        </button>}
      </div>
      {riders.length > 0 && <>
        <div className="field"><label htmlFor="roster-rider">Available roster rider</label>
          <select name="rider" id="roster-rider" defaultValue=""><option value="">Choose a rider</option>
            {riders.map(rider => <option value={rider.id} key={rider.id}>{rider.name}</option>)}
          </select>
        </div>
        <button className="button button-secondary" name="command" value="assign" disabled={pending}>{assigned ? "Replace rider" : "Assign manually"}</button>
      </>}
      {message && <p className="owner-message" role="alert">{message}</p>}
    </form>
  </section>;
}
