import type { Metadata } from "next";
import { OwnerDashboardOverview } from "@/components/zoom-ui";
import { requireOwner } from "@/lib/auth";
import { getOverviewCounts } from "@/lib/owner-data";
import { OwnerShell } from "./owner-shell";

export const metadata: Metadata = {
  title: "Owner workspace",
  robots: { index: false, follow: false },
};

export default async function OwnerPage() {
  const owner = await requireOwner();
  const { newVendorCount, openOrderCount, openComplaintCount } = await getOverviewCounts();

  return (
    <OwnerShell active="/owner">
      <OwnerDashboardOverview
        ownerEmail={owner.email}
        stats={{ newVendorApplications: newVendorCount, openOrders: openOrderCount, openComplaints: openComplaintCount }}
      />
    </OwnerShell>
  );
}
