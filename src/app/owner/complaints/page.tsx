import type { Metadata } from "next";
import { requireOwner } from "@/lib/auth";
import { OwnerShell } from "../owner-shell";

export const metadata: Metadata = { title: "Complaints", robots: { index: false, follow: false } };

export default async function OwnerComplaintsPage() {
  await requireOwner();
  return (
    <OwnerShell active="/owner/complaints">
      <div className="owner-heading"><h1>Complaints</h1></div>
      <p className="owner-card">Submitted complaints will appear here when the online complaint form is available.</p>
    </OwnerShell>
  );
}
