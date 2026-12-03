"use client";

import { useActionState } from "react";
import { cancelVendorSchedule, type VendorPickupActionState } from "./actions";

export function ScheduleCancelButton({ id }: { id: string }) {
  const [state,action,pending] = useActionState(cancelVendorSchedule.bind(null,id), {} as VendorPickupActionState);
  return <form action={action}>
    <button className="button button-secondary" type="submit" disabled={pending}>{pending ? "Cancelling…" : "Cancel schedule"}</button>
    {state.message && <p className="error-summary" role="alert">{state.message}</p>}
  </form>;
}
