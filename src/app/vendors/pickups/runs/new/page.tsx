import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { getVendorApplication, requireVendorAccount } from "@/lib/vendor-account";
import { getVendorPickupSchedule } from "@/lib/vendor-pickups";
import { VendorRunForm } from "../../run-form";

export const metadata: Metadata = { title: "Request pickup run", robots: { index: false, follow: false } };

function todayInLagos() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

export default async function NewVendorRunPage({ searchParams }: { searchParams: Promise<{ scheduleId?: string | string[] }> }) {
  const user = await requireVendorAccount();
  const application = await getVendorApplication(user.id);
  if (application?.status !== "approved") redirect("/vendors/account");
  const rawScheduleId = (await searchParams).scheduleId;
  if (typeof rawScheduleId !== "string" || !z.uuid().safeParse(rawScheduleId).success) notFound();
  const schedule = await getVendorPickupSchedule(user.id, rawScheduleId);
  if (!schedule || schedule.status !== "active") notFound();
  return <section className="wrap form-page form-page-narrow">
    <div className="form-intro">
      <h1>Request a pickup run</h1>
      <p>Choose one of your approved pickup days. Dispatch must confirm the run before you add deliveries.</p>
    </div>
    <VendorRunForm schedule={schedule} minimumDate={todayInLagos()}
      defaultExpectedDeliveries={Math.max(1,Math.ceil((application?.weekly_deliveries ?? 0)/schedule.weekday_numbers.length))} />
    <Link className="text-link mt-4 inline-block" href="/vendors/pickups">Back to vendor pickups</Link>
  </section>;
}
