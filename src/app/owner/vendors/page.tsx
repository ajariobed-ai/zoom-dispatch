import type { Metadata } from "next";
import { requireOwner } from "@/lib/auth";
import { getVendorPage, pageSize } from "@/lib/owner-data";
import { OwnerDate, OwnerPagination, OwnerShell, readPage } from "../owner-shell";
import { VendorDecision } from "./vendor-decision";

export const metadata: Metadata = { title: "Vendor applications", robots: { index: false, follow: false } };

export default async function OwnerVendorsPage({ searchParams }: { searchParams: Promise<{ page?: string | string[] }> }) {
  await requireOwner();
  const page = readPage((await searchParams).page);
  const vendors = await getVendorPage(page);

  return (
    <OwnerShell active="/owner/vendors">
      <div className="owner-heading"><h1>Vendor applications</h1></div>
      {vendors.length === 0 && <p className="owner-card">{page === 1 ? "No vendor applications yet." : "No applications on this page."}</p>}
      <div className="owner-list">
        {vendors.slice(0, pageSize).map((vendor) => (
          <article key={vendor.id} className="owner-card">
            <div className="owner-row">
              <h2>{vendor.business_name}</h2>
              <span className="owner-status" data-status={vendor.status}>{vendor.status}</span>
            </div>
            <dl className="owner-details">
              <div><dt>Owner</dt><dd>{vendor.owner_name}</dd></div>
              <div><dt>Contact</dt><dd><a className="text-link" href={`tel:${vendor.phone}`}>{vendor.phone}</a></dd></div>
              <div><dt>Instagram</dt><dd>{vendor.instagram ?? "Not provided"}</dd></div>
              <div><dt>Pickup area</dt><dd>{vendor.pickup_area}</dd></div>
              <div><dt>Deliveries per week</dt><dd>{vendor.weekly_deliveries}</dd></div>
              <div><dt>Submitted</dt><dd><OwnerDate value={vendor.created_at} /></dd></div>
            </dl>
            {vendor.status === "new" && <VendorDecision vendorId={vendor.id} />}
          </article>
        ))}
      </div>
      <OwnerPagination route="/owner/vendors" page={page} hasNext={vendors.length > pageSize} />
    </OwnerShell>
  );
}
