"use client";

import { useActionState } from "react";
import { updateClientPilot, updateRoster } from "./actions";

export function ClientPilotForm({ enabled }: {enabled:boolean}) {
  const [message,action,pending] = useActionState(updateClientPilot,"");
  return <form action={action} className="owner-list">
    <p>Automatic client dispatch is <strong>{enabled ? "on" : "off"}</strong>. Vendor dispatch is manual.</p>
    <button className="button button-secondary w-fit" name="pilot" value={enabled ? "pause" : "enable"} disabled={pending}>
      {enabled ? "Pause client pilot" : "Enable client pilot"}
    </button>
    {message && <p className="owner-message" role="alert">{message}</p>}
  </form>;
}

export function RosterForm({ id, registered }: {id?:string; registered?:boolean}) {
  const [message,action,pending] = useActionState(updateRoster.bind(null,id ?? null),"");
  return <form action={action} className="owner-list">
    {!id && <>
      <div className="field"><label htmlFor="invite-name">Rider name</label>
        <input id="invite-name" name="name" minLength={2} maxLength={100} required /></div>
      <div className="field"><label htmlFor="invite-email">Email address</label>
        <input id="invite-email" name="email" type="email" maxLength={254} required /></div>
    </>}
    <div className="owner-actions">
      {(!id || !registered) && <button className="button" name="command" value="invite" disabled={pending}>
        {id ? "Resend invite" : "Send invite"}
      </button>}
      {id && <button className="button button-secondary" name="command" value="disable" disabled={pending}>Disable access</button>}
    </div>
    {message && <p className="owner-message" role="status">{message}</p>}
  </form>;
}
