"use client";

import { useActionState, useState } from "react";
import type { VendorPickupSchedule } from "@/lib/vendor-pickups";
import { PickupAddressFields } from "@/components/vendor-pickups/address-fields";
import { saveVendorSchedule, type VendorPickupActionState } from "@/app/vendors/pickups/actions";

const weekdays = [
  { value: 1, label: "Monday" }, { value: 2, label: "Tuesday" }, { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" }, { value: 5, label: "Friday" }, { value: 6, label: "Saturday" }, { value: 7, label: "Sunday" },
];

export function VendorScheduleForm({ schedule }: { schedule: VendorPickupSchedule | null }) {
  const [state,action,pending] = useActionState(saveVendorSchedule.bind(null,schedule?.id ?? null), {} as VendorPickupActionState);
  const [days,setDays] = useState<number[]>(schedule?.weekday_numbers ?? []);
  const [start,setStart] = useState(schedule?.pickup_window_start.slice(0,5) ?? "09:00");
  const [end,setEnd] = useState(schedule?.pickup_window_end.slice(0,5) ?? "12:00");
  function toggle(day: number) {
    setDays(current => current.includes(day) ? current.filter(value => value !== day) : [...current,day].sort((a,b) => a-b));
  }
  return <form className="form-card grid gap-5" action={action} aria-busy={pending}>
    {state.message && <p className="error-summary" role="alert">{state.message}</p>}
    <fieldset className="field-grid">
      <legend className="font-bold">Pickup days</legend>
      {weekdays.map(day => <label key={day.value} className="flex min-h-11 items-center gap-2">
        <input type="checkbox" name="weekday" value={day.value} checked={days.includes(day.value)} onChange={() => toggle(day.value)} />
        {day.label}
      </label>)}
    </fieldset>
    <div className="grid grid-cols-2 gap-3">
      <label className="field">Pickup window starts
        <input name="pickupWindowStart" type="time" value={start} required onChange={event => setStart(event.target.value)} />
      </label>
      <label className="field">Pickup window ends
        <input name="pickupWindowEnd" type="time" value={end} required onChange={event => setEnd(event.target.value)} />
      </label>
    </div>
    <p className="text-sm text-slate-600">Times use Benin City time (WAT).</p>
    <PickupAddressFields key={schedule?.id ?? "new-schedule"} address={schedule?.pickup_address} />
    <button className="button" type="submit" disabled={pending || days.length === 0}>
      {pending ? "Sending request…" : schedule ? "Send schedule for review" : "Request recurring pickups"}
    </button>
  </form>;
}
