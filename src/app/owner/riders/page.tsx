import Link from "next/link";
import { requireOwner } from "@/lib/auth";
import { clientPilotEnabled, roster } from "@/lib/rider-dispatch";
import { OwnerShell } from "../owner-shell";
import { ClientPilotForm, RosterForm } from "./roster-form";

export const metadata = { title: "Riders", robots: { index:false, follow:false } };

export default async function OwnerRidersPage() {
  await requireOwner();
  const [{rows},pilot] = await Promise.all([roster(),clientPilotEnabled()]);
  return <OwnerShell active="/owner/riders">
    <div className="owner-heading"><h1>Riders</h1></div>
    <ClientPilotForm enabled={pilot} />
    <div className="owner-grid owner-two">
      <section className="owner-card">
        <h2>Rider roster</h2>
        {!rows.length && <p>No riders yet. Invite a rider to get started.</p>}
        <ul className="owner-list">
          {rows.map(rider => <li className="owner-card break-words" key={rider.id}>
            <div className="owner-row"><strong>{rider.name}</strong><span className="owner-status">{rider.availability}</span></div>
            <p className="break-all">{rider.email}</p>
            {rider.order_id && <p>Current job <Link className="text-link owner-code" href={"/owner/orders/" + rider.order_id}>{rider.order_code}</Link></p>}
            {!rider.enabled ? <p>Access disabled</p> : <>
              {!rider.registered && <p>{rider.invite_active ? "Invitation awaiting setup" : "No active invitation"}</p>}
              <RosterForm id={rider.id} registered={rider.registered} />
            </>}
          </li>)}
        </ul>
      </section>
      <section className="owner-card self-start"><h2>Invite a rider</h2>
        <p>Riders receive a link to set their own password. It expires after 24 hours.</p>
        <RosterForm />
        <Link className="text-link" href="/rider/login">Open rider sign-in</Link>
      </section>
    </div>
  </OwnerShell>;
}
