import type { Metadata } from "next";
import { OwnerDashboardOverview } from "@/components/zoom-ui";
import { requireOwner } from "@/lib/auth";
import { getComplaintPage, getDashboardOrders, getOverviewCounts } from "@/lib/owner-data";
import { OwnerShell } from "./owner-shell";
import { DispatchQueues } from "./dispatch-queues";

export const metadata: Metadata = {
  title: "Owner workspace",
  robots: { index: false, follow: false },
};

export default async function OwnerPage() {
  const owner = await requireOwner();
  const [counts, activeOrders, failedOrders, complaints] = await Promise.all([
    getOverviewCounts(), getDashboardOrders("active"), getDashboardOrders("failed"), getComplaintPage(1),
  ]);

  return (
    <OwnerShell active="/owner">
      <OwnerDashboardOverview
        ownerEmail={owner.email}
        stats={{ newVendorApplications: counts.newVendorCount, openOrders: counts.openOrderCount, openComplaints: counts.openComplaintCount }}
      >
        <DispatchQueues activeOrders={activeOrders} failedOrders={failedOrders} complaints={complaints.filter((item) => item.status === "open").slice(0, 5)} />
      </OwnerDashboardOverview>
    </OwnerShell>
  );
}
