import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { getProfile } from "@/lib/auth";
import { getVendorApplication, requireVendorAccount } from "@/lib/vendor-account";
import { getVendorPickupSchedule } from "@/lib/vendor-pickups";
import { VendorScheduleForm } from "./schedule-form";

export const metadata: Metadata = { title: "Recurring vendor pickups" };

export default async function BatchPickupPage({ searchParams }: { searchParams: Promise<{ edit?: string | string[] }> }) {
  if (await getProfile() === "client") redirect("/send");
  const user = await requireVendorAccount();
  const application = await getVendorApplication(user.id);
  if (application?.status !== "approved") redirect("/vendors/account");
  const query = await searchParams;
  const editId = typeof query.edit === "string" ? query.edit : null;
  if (editId && !z.uuid().safeParse(editId).success) notFound();
  const schedule = editId ? await getVendorPickupSchedule(user.id,editId) : null;
  if (editId && (!schedule || schedule.status === "cancelled")) notFound();

  return <section className="wrap form-page form-page-narrow">
    <div className="form-intro">
      <h1>{schedule ? "Update recurring pickups" : "Request recurring pickups"}</h1>
      <p>Choose weekly pickup days and a window. Dispatch will review the schedule before it becomes available for pickup requests.</p>
    </div>
    <VendorScheduleForm schedule={schedule} />
    <Link className="text-link mt-4 inline-block" href="/vendors/pickups">Back to vendor pickups</Link>
  </section>;
}
