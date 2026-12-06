import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeliveryTimeline } from "@/components/delivery-dashboard/delivery-timeline";
import { parseOrderCode } from "@/lib/tracking";
import { requireVendorAccount } from "@/lib/vendor-account";
import { getDeliveryTimeline } from "@/lib/account-deliveries";

export const metadata: Metadata = { title: "Delivery timeline", robots: { index: false, follow: false } };

export default async function VendorOrderTimeline({ params }: { params: Promise<{ orderCode: string }> }) {
  const user = await requireVendorAccount();
  const code = parseOrderCode((await params).orderCode);
  if (!code) notFound();
  const delivery = await getDeliveryTimeline(user.id, code, "vendor");
  if (!delivery) notFound();

  return <DeliveryTimeline delivery={delivery} path="/vendors/orders" autoRefresh />;
}
