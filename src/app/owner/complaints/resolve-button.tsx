"use client";

import { useActionState } from "react";
import { resolveComplaint } from "./action";

export function ResolveButton({ id }: { id: string }) {
  const [state, action, pending] = useActionState(() => resolveComplaint(id), {} as { message?: string });
  return (
    <form action={action} aria-busy={pending}>
      <button className="button" type="submit" disabled={pending}>{pending ? "Saving…" : "Mark resolved"}</button>
      {state.message && <p className="owner-message" role="alert">{state.message}</p>}
    </form>
  );
}
