import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { getDatabase } from "@/lib/db";
import { readRider, readRiderJob, readRiderStats } from "@/lib/rider-dispatch";
import { RiderWorkspace } from "./workspace";

export const metadata = { title: "Rider portal", robots: { index:false, follow:false } };

export default async function RiderPortal() {
  const user = await getUser();
  if (!user) redirect("/rider/login");
  const {rows:[rider]} = await readRider(getDatabase(),user.id);
  if (!rider) redirect("/rider/login");
  const database = getDatabase();
  const [{rows:[job]}, stats] = await Promise.all([
    readRiderJob(database,rider.id), readRiderStats(database,rider.id),
  ]);
  return <RiderWorkspace name={rider.name} online={rider.online} job={job ? {
    ...job,expires_at:job.expires_at?.toISOString() ?? null,
  } : null} stats={stats} readOnly={process.env.NODE_ENV !== "production" && process.env.RIDER_READ_ONLY_PREVIEW === "1"} />;
}
