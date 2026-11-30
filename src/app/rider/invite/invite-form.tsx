"use client";

import { useActionState, useSyncExternalStore } from "react";
import { finishInvite } from "../actions";

function subscribe(listener: () => void) {
  window.addEventListener("hashchange",listener);
  return () => window.removeEventListener("hashchange",listener);
}
const readToken = () => new URLSearchParams(location.hash.slice(1)).get("token") ?? "";

export function InviteForm() {
  const token = useSyncExternalStore(subscribe,readToken,() => null);
  const [message, action, pending] = useActionState(finishInvite,"");
  if (token === "") return <p className="form-card">Open the link from your invitation email to continue.</p>;
  return <form action={action} className="form-card">
    {message && <p className="error-summary" role="alert">{message}</p>}
    <input type="hidden" name="token" value={token ?? ""} />
    <div className="field">
      <label htmlFor="rider-password">Password</label>
      <input id="rider-password" name="password" type="password" autoComplete="new-password" minLength={12}
        maxLength={128} aria-describedby="rider-password-hint" required />
      <p id="rider-password-hint">Use at least 12 characters.</p>
    </div>
    <button type="submit" className="button" disabled={!token || pending}>{pending ? "Setting up…" : "Set password"}</button>
  </form>;
}
