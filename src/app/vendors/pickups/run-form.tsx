"use client";

import { useActionState, useState } from "react";
import type { VendorPickupSchedule } from "@/lib/vendor-pickups";
import { PickupAddressFields } from "@/components/vendor-pickups/address-fields";
import { requestVendorPickupRun, type VendorPickupActionState } from "./actions";

export function VendorRunForm({ schedule, minimumDate, defaultExpectedDeliveries }: {
  schedule: VendorPickupSchedule; minimumDate: string; defaultExpectedDeliveries: number;
}) {
  const [state,action,pending] = useActionState(requestVendorPickupRun.bind(null,schedule.id), {} as VendorPickupActionState);
  const [start,setStart] = useState(schedule.pickup_window_start.slice(0,5));
  const [end,setEnd] = useState(schedule.pickup_window_end.slice(0,5));
  const [expected,setExpected] = useState(String(defaultExpectedDeliveries));
  return <form className="form-card grid gap-5" action={action} aria-busy={pending}>
    {state.message && <p className="error-summary" role="alert">{state.message}</p>}
    <label className="field">Pickup date
      <input name="scheduledFor" type="date" min={minimumDate} required />
    </label>
    <div className="grid grid-cols-2 gap-3">
      <label className="field">Window starts
        <input name="pickupWindowStart" type="time" value={start} required onChange={event => setStart(event.target.value)} />
      </label>
      <label className="field">Window ends
        <input name="pickupWindowEnd" type="time" value={end} required onChange={event => setEnd(event.target.value)} />
      </label>
    </div>
    <label className="field">Expected deliveries
      <input name="expectedDeliveries" type="number" min={1} max={1000} value={expected} required
        onChange={event => setExpected(event.target.value)} />
    </label>
    <PickupAddressFields key={schedule.id} address={schedule.pickup_address} />
    <p className="text-sm text-slate-600">Dispatch will confirm this run before you add deliveries. Times use Benin City time (WAT).</p>
    <button className="button" type="submit" disabled={pending}>{pending ? "Requesting pickup…" : "Request pickup run"}</button>
  </form>;
}
