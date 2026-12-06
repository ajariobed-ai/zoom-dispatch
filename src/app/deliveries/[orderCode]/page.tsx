import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireClientAccount } from "@/lib/auth";
import { getDeliveryTimeline } from "@/lib/account-deliveries";
import { parseOrderCode } from "@/lib/tracking";
import { DeliveryTimeline } from "@/components/delivery-dashboard/delivery-timeline";

export const metadata: Metadata = { title: "Delivery timeline", robots: { index: false, follow: false } };

export default async function ClientOrderTimeline({ params }: { params: Promise<{ orderCode: string }> }) {
  const user = await requireClientAccount();
  const code = parseOrderCode((await params).orderCode);
  if (!code) notFound();
  const delivery = await getDeliveryTimeline(user.id, code, "client");
  if (!delivery) notFound();

  return <DeliveryTimeline delivery={delivery} path="/deliveries" autoRefresh />;
}
