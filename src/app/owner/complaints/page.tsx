import type { Metadata } from "next";
import { requireOwner } from "@/lib/auth";
import { complaintLabels } from "@/lib/complaints";
import { getComplaintPage, pageSize } from "@/lib/owner-data";
import { OwnerDate, OwnerPagination, OwnerShell, readPage } from "../owner-shell";
import { ResolveButton } from "./resolve-button";

export const metadata: Metadata = { title: "Complaints", robots: { index: false, follow: false } };

export default async function OwnerComplaintsPage({ searchParams }: { searchParams: Promise<{ page?: string | string[] }> }) {
  await requireOwner();
  const page = readPage((await searchParams).page);
  const complaints = await getComplaintPage(page);
  return (
    <OwnerShell active="/owner/complaints">
      <div className="owner-heading"><h1>Complaints</h1></div>
      {complaints.length === 0 && <p className="owner-card">{page === 1 ? "No complaints yet." : "No complaints on this page."}</p>}
      <div className="owner-list">
        {complaints.slice(0, pageSize).map((complaint) => (
          <article id={`complaint-${complaint.id}`} className="owner-card owner-list scroll-mt-4" key={complaint.id}>
            <div className="owner-row">
              <h2>{complaintLabels[complaint.type]}</h2>
              <span className="owner-status" data-status={complaint.status}>{complaint.status}</span>
            </div>
            <p className="owner-code"><strong>{complaint.order_code}</strong> · <OwnerDate value={complaint.created_at} /></p>
            <p className="whitespace-pre-wrap wrap-anywhere">{complaint.description}</p>
            {complaint.has_photo && (
              <a className="text-link" href={`/owner/complaints/${complaint.id}/photo`} target="_blank" rel="noreferrer">View attached photo</a>
            )}
            {complaint.status === "open" && <ResolveButton id={complaint.id} />}
          </article>
        ))}
      </div>
      <OwnerPagination route="/owner/complaints" page={page} hasNext={complaints.length > pageSize} />
    </OwnerShell>
  );
}
