"use client";

import { useActionState } from "react";
import Link from "next/link";
import { nextStatuses, type OrderStatus } from "@/lib/dispatch";
import { updateOrderStatus, type OwnerActionState } from "./actions";

const actionLabels: Partial<Record<OrderStatus, string>> = {
  picked_up: "Confirm pickup",
  on_the_way: "Mark on the way",
  delivered: "Mark delivered",
};

export function AdvanceOrderButton({ id, code, status }: { id: string; code: string; status: OrderStatus }) {
  const [state, action, pending] = useActionState(updateOrderStatus.bind(null, id, status), {} as OwnerActionState);
  const next = nextStatuses[status][0];
  const label = actionLabels[next];
  if (!label) return null;
  if (next === "picked_up") return <p className="text-sm">Waiting for the rider to upload pickup proof.</p>;
  if (next === "delivered") {
    return <Link className="button owner-secondary" href={`/owner/orders/${id}`}>Add proof to mark delivered<span className="sr-only"> for {code}</span></Link>;
  }

  return (
    <form action={action} className="owner-list" aria-busy={pending}>
      <input type="hidden" name="status" value={next} />
      <button className="button owner-secondary" type="submit" disabled={pending}>
        {pending ? "Saving…" : label}<span className="sr-only"> for {code}</span>
      </button>
      {state.message && <p className="owner-message" role="alert">{state.message}</p>}
    </form>
  );
}
