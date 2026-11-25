"use client";

import { useActionState } from "react";
import { reviewVendor, type OwnerActionState } from "../actions";

export function VendorDecision({ vendorId }: { vendorId: string }) {
  const [state, action, pending] = useActionState(reviewVendor.bind(null, vendorId), {} as OwnerActionState);

  return (
    <form action={action} aria-busy={pending}>
      <div className="owner-actions">
        <button type="submit" className="button" name="decision" value="approved" disabled={pending}>Approve</button>
        <button type="submit" className="button owner-secondary" name="decision" value="rejected" disabled={pending}>Reject</button>
      </div>
      {state.message && <p className="owner-message" role="alert">{state.message}</p>}
    </form>
  );
}
